pipeline {
    agent any

    options {
        timestamps()
        timeout(time: 20, unit: 'MINUTES')
    }

    parameters {
    string(name: 'APP_NAME', defaultValue: 'employee-app', description: 'employee_ci-cd-application')
    choice(name: 'DEPLOY_ENV', choices: ['dev', 'staging', 'production'], description: 'Target environment')
    booleanParam(name: 'RUN_TESTS', defaultValue: true, description: 'Run automated tests before deploy')
    booleanParam(name: 'APPROVED', defaultValue: false, description: 'Manual approval flag for deployment')
  }

    environment {
    BACKEND_IMAGE = 'employee-frontend'
    FRONTEND_IMAGE = 'employee-backend'
    IMAGE_TAG = "${BUILD_NUMBER}"
    DOCKERHUB_USER = 'karthibalaraman'
    DOCKERHUB_REPO = 'employee-cicd-docker'
}

    stages {
        stage('Checkout') {
            steps {
                
                git(
                        url: 'https://github.com/karthibalaraman/docker-jenkins.git',
                        branch: 'main'
                    )
            }
        }

        stage('validate'){
            steps{
                echo "Application: ${params.APP_NAME}"
                echo "Deployment Environment: ${params.DEPLOY_ENV}"

                     sh '''
                        echo "Checking project files..."

                                test -f backend/package.json
                                test -f backend/package-lock.json
                                test -f backend/Dockerfile

                                test -f frontend/Dockerfile
                                test -f frontend/nginx.conf

                                test -f database/init.sql
                                test -f docker-compose.yml

                                echo "Project structure validation successful."
                        '''

            }
        }

        stage('Install Dependencies') {
    steps {
        echo 'Installing backend dependencies...'

        sh '''
            docker run --rm \
                --volumes-from jenkins:rw \
                -w "$WORKSPACE/backend" \
                node:22-alpine \
                npm ci
        '''

        echo 'Backend dependencies installed successfully.'
    }
}

        stage('Test') {
    when {
        expression {
            return params.RUN_TESTS
        }
    }

    steps {
        echo 'Running backend tests...'

        sh '''
            docker run --rm \
                --volumes-from jenkins:rw \
                -w "$WORKSPACE/backend" \
                node:22-alpine \
                npm test
        '''

        echo 'Backend tests completed successfully.'
    }
}

        stage('Archive Artifacts') {
    steps {
        sh '''
            mkdir -p build-artifacts

            cp backend/package.json build-artifacts/
            cp backend/package-lock.json build-artifacts/
            cp database/init.sql build-artifacts/
        '''

        archiveArtifacts(
            artifacts: 'build-artifacts/**',
            fingerprint: true
        )
    }
}
        stage('build docker images'){
    parallel {
        stage('backend image'){
            steps{
                sh 'docker build -t ${BACKEND_IMAGE}:${BUILD_NUMBER} ./backend'

            }
        }

        stage('frontend image'){
            steps{
                sh 'docker build -t ${FRONTEND_IMAGE}:${BUILD_NUMBER} ./frontend'

            }
        }

        
    }
}
        stage('Docker Hub Login') {
    steps {
        withCredentials([
            usernamePassword(
                credentialsId: 'dockerhub-employee',
                usernameVariable: 'DOCKER_USER',
                passwordVariable: 'DOCKER_PASSWORD'
            )
        ]) {
            sh '''
                echo "$DOCKER_PASSWORD" | docker login \
                    -u "$DOCKER_USER" \
                    --password-stdin
            '''
        }
    }
}

stage('docker image push'){
    parallel{
        stage('frontend push'){
            steps{
                sh '''
                docker tag ${FRONTEND_IMAGE}:${IMAGE_TAG} ${DOCKERHUB_USER}/${DOCKERHUB_REPO}:frontend-${IMAGE_TAG}

                docker push  ${DOCKERHUB_USER}/${DOCKERHUB_REPO}:frontend-${IMAGE_TAG}

                '''
            }
        }
        stage('backend push'){
            steps{
                sh '''
                docker tag ${BACKEND_IMAGE}:${IMAGE_TAG} ${DOCKERHUB_USER}/${DOCKERHUB_REPO}:backend-${IMAGE_TAG}

                docker push  ${DOCKERHUB_USER}/${DOCKERHUB_REPO}:backend-${IMAGE_TAG}

                '''
            }
        }
    }
}
        stage('Deployment Approval') {
    when {
        expression {
            params.DEPLOY_ENV == 'production'
        }
    }

    steps {
        timeout(time: 4, unit: 'MINUTES') {
            input(
                message: "Approve deployment to ${params.DEPLOY_ENV}?",
                ok: 'Deploy'
            )
        }
    }
}
        
stage('Deploy Application') {
    steps {
        echo "Deploying to ${params.DEPLOY_ENV}..."

        withCredentials([
            file(credentialsId: 'employee-env', variable: 'ENV_FILE')
        ]) {
            sh '''
                set -e

                cp "$ENV_FILE" .env

                grep '^MYSQL_DATABASE=' "$ENV_FILE"

                export IMAGE_TAG=${IMAGE_TAG}
                export DOCKERHUB_USER=${DOCKERHUB_USER}

                docker compose pull
                docker compose up -d
            '''
        }

        echo 'Application deployment completed.'
    }
}

        stage('Health Check') {
    steps {
        echo 'Checking application health...'

        sh '''
            sleep 10

            docker compose ps

            docker inspect app_db \
                --format='Database status: {{.State.Health.Status}}'

            docker inspect app_backend \
                --format='Backend status: {{.State.Health.Status}}'

            docker exec app_frontend \
                wget -q -O- http://127.0.0.1/
        '''

        echo 'Health checks completed.'
    }
}

        
    }

    post {
        always {
            echo 'Pipeline execution completed.'
        }
    }
}

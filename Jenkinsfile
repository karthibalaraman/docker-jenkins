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

        stage('install'){
            steps {
        echo 'Installing backend dependencies...'
                sh '''
    echo "Checking Jenkins workspace..."
    pwd

    echo "Checking backend files..."
    ls -la backend/

    echo "Checking Git tracking..."
    git ls-files backend/package-lock.json

    echo "Checking lockfile..."
    test -f backend/package-lock.json && echo "LOCKFILE FOUND" || echo "LOCKFILE MISSING"
'''

        sh '''
            docker run --rm \
                -v "$WORKSPACE/backend:/app" \
                -w /app \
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
                -v "$WORKSPACE/backend:/app" \
                -w /app \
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

        
    }

    post {
        always {
            echo 'Pipeline execution completed.'
        }
    }
}

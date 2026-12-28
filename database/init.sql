CREATE DATABASE IF NOT EXISTS employee_db;
USE employee_db;

CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  department VARCHAR(100) NOT NULL,
  job_title VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO employees (name, email, department, job_title) VALUES
('Ananya Sharma', 'ananya.sharma@example.com', 'Engineering', 'Software Engineer'),
('Rahul Kumar', 'rahul.kumar@example.com', 'Human Resources', 'HR Executive'),
('Meera Iyer', 'meera.iyer@example.com', 'Finance', 'Accountant');

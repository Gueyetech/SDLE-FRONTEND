pipeline {
    agent any

    environment {
        DOCKER_HUB_USER = 'yadex34'
        IMAGE_NAME = 'sdle-frontend'
        IMAGE_TAG = "${BUILD_NUMBER}"
        DOCKER_IMAGE = "${DOCKER_HUB_USER}/${IMAGE_NAME}"
    }

    stages {
        stage('Checkout') {
            steps {
                echo '📥 Récupération du code source...'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo '📦 Installation des dépendances...'
                sh 'npm ci'
            }
        }

        stage('Lint') {
            steps {
                echo '🔍 Vérification du code (ESLint)...'
                sh 'npm run lint || true'
            }
        }

        stage('Build') {
            steps {
                echo '🔨 Build du frontend Next.js...'
                sh 'npm run build'
            }
        }

        stage('Security Scan - Code Source') {
            steps {
                echo '🔒 Analyse de sécurité du code source avec Trivy...'
                sh '''
                    # Scan des dépendances pour détecter les vulnérabilités
                    trivy fs --severity HIGH,CRITICAL --format table . || true
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                echo '🐳 Construction de l\'image Docker...'
                sh "docker build -t ${DOCKER_IMAGE}:${IMAGE_TAG} -t ${DOCKER_IMAGE}:latest ."
            }
        }

        stage('Security Scan - Docker Image') {
            steps {
                echo '🔒 Scan de vulnérabilités de l\'image Docker avec Trivy...'
                sh """
                    trivy image --severity HIGH,CRITICAL --format table ${DOCKER_IMAGE}:${IMAGE_TAG} || true
                """
            }
        }

        stage('Push to Docker Hub') {
            steps {
                echo '🚀 Push de l\'image vers Docker Hub...'
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin
                        docker push ${DOCKER_IMAGE}:${IMAGE_TAG}
                        docker push ${DOCKER_IMAGE}:latest
                        docker logout
                    '''
                }
            }
        }
    }

    post {
        success {
            echo '✅ Pipeline CI Frontend terminé avec succès !'
        }
        failure {
            echo '❌ Pipeline CI Frontend échoué.'
        }
        always {
            echo '🧹 Nettoyage...'
            sh "docker rmi ${DOCKER_IMAGE}:${IMAGE_TAG} || true"
        }
    }
}

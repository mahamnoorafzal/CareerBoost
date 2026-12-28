pipeline {
    agent any

    environment {
        IMAGE = 'mahamnoor/careerboost-frontend'
        DEPLOYMENT = 'careerboost-frontend'
        CONTAINER = 'careerboost-frontend'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Image') {
            steps {
                sh '''
                    docker build -f frontend/Dockerfile \
                    -t $IMAGE:$BUILD_NUMBER .
                '''
            }
        }

        stage('Push Image') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login \
                        -u "$DOCKER_USER" --password-stdin
                        docker push $IMAGE:$BUILD_NUMBER
                        docker logout
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                sh '''
                    kubectl set image deployment/$DEPLOYMENT \
                    $CONTAINER=$IMAGE:$BUILD_NUMBER

                    kubectl rollout status deployment/$DEPLOYMENT \
                    --timeout=180s
                '''
            }
        }
    }
}

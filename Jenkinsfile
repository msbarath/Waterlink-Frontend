pipeline {

    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {

        IMAGE_REPO = 'barathms007/waterlink-frontend'
        CONTAINER_NAME = 'waterlink-smoke'
        HOST_PORT = '18080'
    }

    stages {

        stage('GitHub Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh '''
                    set -eu
                    node --version
                    npm --version
                    npm ci
                '''
            }
        }

        stage('React Production Build') {
            steps {
                sh '''
                    set -eu
                    npm run build
                    test -f dist/index.html
                '''
            }
        }

        stage('Docker Image Build') {
            steps {
                script {
                    def commitId = sh(
                        script: 'git rev-parse --short=8 HEAD',
                        returnStdout: true
                    ).trim()

                    env.IMAGE_TAG = "${env.BUILD_NUMBER}-${commitId}"
                }

                sh '''
                    docker build --pull \
                    -t "$IMAGE_REPO:$IMAGE_TAG" .
                '''
            }
        }

        stage('Push Image to Docker Hub') {
            steps {

                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DH_USER',
                        passwordVariable: 'DH_TOKEN'
                    )
                ]) {

                    sh '''
                        set +x

                        printf '%s' "$DH_TOKEN" | docker login \
                            --username "$DH_USER" \
                            --password-stdin

                        docker push "$IMAGE_REPO:$IMAGE_TAG"

                        docker logout
                    '''
                }
            }
        }

        stage('Docker Run Smoke Test') {
            steps {

                sh '''
                    set -eu

                    docker pull "$IMAGE_REPO:$IMAGE_TAG"

                    docker rm -f "$CONTAINER_NAME" \
                    >/dev/null 2>&1 || true

                    docker run -d \
                        --name "$CONTAINER_NAME" \
                        -p "127.0.0.1:$HOST_PORT:80" \
                        "$IMAGE_REPO:$IMAGE_TAG"

                    cleanup() {
                        docker rm -f "$CONTAINER_NAME" \
                        >/dev/null 2>&1 || true
                    }

                    trap cleanup EXIT

                    for i in $(seq 1 20); do

                        if curl -fsS \
                        "http://127.0.0.1:$HOST_PORT/" \
                        -o /dev/null; then

                            echo "WaterLink Docker test successful"
                            exit 0
                        fi

                        sleep 2
                    done

                    docker logs "$CONTAINER_NAME"

                    echo "Docker smoke test failed"
                    exit 1
                '''
            }
        }

        stage('Update GitOps Repository') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'github-gitops-creds',
                        usernameVariable: 'GIT_USERNAME',
                        passwordVariable: 'GIT_TOKEN'
                    )
                ]) {
                    sh '''
                        set -eu
                        set +x

                        export GIT_TERMINAL_PROMPT=0

                        ASKPASS=$(mktemp)

                        cat > "$ASKPASS" <<'EOF'
#!/bin/sh
case "$1" in
    *Username*) printf '%s\n' "$GIT_USERNAME" ;;
    *Password*) printf '%s\n' "$GIT_TOKEN" ;;
esac
EOF

                        chmod 700 "$ASKPASS"
                        export GIT_ASKPASS="$ASKPASS"

                        trap 'rm -f "$ASKPASS"; rm -rf gitops-repo' EXIT

                        git clone https://github.com/msbarath/waterlink-gitops.git gitops-repo

                        cd gitops-repo

                        sed -i -E "s#(^[[:space:]]*image:[[:space:]]*barathms007/waterlink-frontend:).*#\\1${IMAGE_TAG}#" k8s/deployment.yaml

                        git config user.name "Jenkins CI"
                        git config user.email "jenkins@users.noreply.github.com"

                        git add k8s/deployment.yaml

                        if git diff --cached --quiet; then
                            echo "Image tag is already up to date"
                        else
                            git commit -m "Deploy WaterLink image ${IMAGE_TAG}"
                            git push origin HEAD:main
                        fi
                    '''
                }
            }
        }
    }

    post {
        always {
            sh '''
                docker rm -f "$CONTAINER_NAME" \
                >/dev/null 2>&1 || true
            '''
        }

        success {
            echo 'WATERLINK CI PIPELINE SUCCESSFUL!'
        }

        failure {
            echo 'PIPELINE FAILED - CHECK CONSOLE OUTPUT'
        }
    }
}
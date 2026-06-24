# AetherLearn Cloud Run Deployment Script
# Ensure you are logged into gcloud before running: gcloud auth login

$PROJECT_ID = Read-Host "Enter your Google Cloud Project ID"
$GEMINI_API_KEY = Read-Host "Enter your Gemini API Key (press Enter to skip and deploy without setting it)"
$REGION = "us-central1"
$SERVICE_NAME = "aether-learn"

Write-Host "`n[1/3] Configuring gcloud project..." -ForegroundColor Cyan
gcloud config set project $PROJECT_ID

Write-Host "`n[2/3] Building container image using Cloud Builds..." -ForegroundColor Cyan
gcloud builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME

Write-Host "`n[3/3] Deploying to Google Cloud Run..." -ForegroundColor Cyan

$ENV_VARS = "NODE_ENV=production"
if ($GEMINI_API_KEY) {
    $ENV_VARS += ",GEMINI_API_KEY=$GEMINI_API_KEY"
}

gcloud run deploy $SERVICE_NAME `
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME `
  --platform managed `
  --region $REGION `
  --allow-unauthenticated `
  --set-env-vars=$ENV_VARS

Write-Host "`n Deployment complete!" -ForegroundColor Green

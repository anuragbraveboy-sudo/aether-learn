# AetherLearn Cloud Run Deployment Script
# Ensure you are logged into gcloud before running: gcloud auth login

$PROJECT_ID = Read-Host "Enter your Google Cloud Project ID"
$GEMINI_API_KEY = Read-Host "Enter your Gemini API Key (press Enter to skip and deploy without setting it)"
$REGION = "us-central1"
$SERVICE_NAME = "aether-learn"

# Resolve gcloud command path
$GCLOUD_CMD = "gcloud"
$standaloneGcloud = "C:\Users\Krish Kumar\.gemini\antigravity\scratch\gcloud\google-cloud-sdk\bin\gcloud.cmd"

if (-not (Get-Command gcloud -ErrorAction SilentlyContinue)) {
    if (Test-Path $standaloneGcloud) {
        $GCLOUD_CMD = $standaloneGcloud
        Write-Host "Using standalone gcloud CLI from scratch folder." -ForegroundColor Yellow
    } else {
        Write-Error "Google Cloud CLI (gcloud) is not installed or not in PATH. Please run the setup script in the parent folder first."
        exit 1
    }
}

Write-Host "`n[1/3] Configuring gcloud project..." -ForegroundColor Cyan
& $GCLOUD_CMD config set project $PROJECT_ID

Write-Host "`n[2/3] Building container image using Cloud Builds..." -ForegroundColor Cyan
& $GCLOUD_CMD builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME

Write-Host "`n[3/3] Deploying to Google Cloud Run..." -ForegroundColor Cyan

$ENV_VARS = "NODE_ENV=production"
if ($GEMINI_API_KEY) {
    $ENV_VARS += ",GEMINI_API_KEY=$GEMINI_API_KEY"
}

& $GCLOUD_CMD run deploy $SERVICE_NAME `
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME `
  --platform managed `
  --region $REGION `
  --allow-unauthenticated `
  --set-env-vars=$ENV_VARS

Write-Host "`n Deployment complete!" -ForegroundColor Green

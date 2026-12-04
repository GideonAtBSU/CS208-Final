# Basic Windows setup for the Downtown Donuts project.
#
# Before you run this:
#   1. Install Node.js and MariaDB (https://mariadb.org/download)
#   2. Make sure the MariaDB service is running
#
# Run it from anywhere:
#   powershell -ExecutionPolicy Bypass -File .\setup_scripts\setup_windows.ps1

# Go to the project root (this file lives in setup_scripts)
Set-Location (Split-Path -Parent $PSScriptRoot)

# Make sure the mysql command works
if (-not (Get-Command mysql -ErrorAction SilentlyContinue)) {
    Write-Host "Could not find the mysql command."
    Write-Host "Install MariaDB, then open a NEW terminal and try again."
    exit 1
}

# Create the database and tables (asks for your MariaDB root password)
Write-Host "Creating the database tables..."
mysql -u root -p -e "source setup_scripts/create_demo_table.sql"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Creating the tables failed. Is MariaDB running, and is the password right?"
    exit 1
}

# Install the packages
Write-Host "Installing npm packages..."
npm install

# Start the site
Write-Host "Starting the site at http://localhost:3000"
npm start

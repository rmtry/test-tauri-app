# Build Finnish Telex Keyboard Hook DLL
# This script compiles the keyboard hook DLL for Windows

$ErrorActionPreference = "Stop"

Write-Host "Building Finnish Telex Keyboard Hook..." -ForegroundColor Cyan

# Check if Visual Studio is installed
try {
    $vswhere = Get-Command vswhere -ErrorAction SilentlyContinue
    if (-not $vswhere) {
        Write-Host "Visual Studio not found. Please install Visual Studio Build Tools." -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "Failed to check for Visual Studio." -ForegroundColor Yellow
    exit 1
}

# Compile the keyboard hook DLL
$cppFile = Join-Path $PSScriptRoot "finnish-telex-hook.cpp"
$outputDir = Join-Path $PSScriptRoot "hooks"
$outputFile = Join-Path $outputDir "finnish-telex-hook.dll"

if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir | Out-Null
}

# Compile using cl.exe (Visual Studio compiler)
$clPath = & $vswhere -latest -find MSVC**\bin\cl.exe
if ($clPath) {
    Write-Host "Found Visual Studio compiler at: $clPath" -ForegroundColor Green
    
    # Compile the DLL
    $compileArgs = @(
        "/c",
        "/EHsc",
        "/W4",
        "/O2",
        "/LD",
        "/Fe:`"$outputFile`"",
        "`"$cppFile`""
    )
    
    & $clPath @compileArgs
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Successfully built Finnish Telex Keyboard Hook DLL: $outputFile" -ForegroundColor Green
    } else {
        Write-Host "Failed to build keyboard hook DLL." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "Could not find Visual Studio compiler. Please install Visual Studio Build Tools." -ForegroundColor Yellow
    exit 1
}

Write-Host "Build complete!" -ForegroundColor Green

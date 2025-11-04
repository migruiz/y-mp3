@echo off
setlocal ENABLEDELAYEDEXPANSION

REM ================================================
REM  Multi-Architecture Build Script (Windows .bat)
REM  Builds two separate images:
REM    1) x86_64 / AMD64 using Dockerfile -> y-mp3:latest
REM    2) ARMv7 (Raspberry Pi) using Dockerfile.pi -> y-mp3:pi
REM  Optional: also creates a combined multi-arch manifest tag if PUSH=1 and REGISTRY set.
REM ================================================

REM ---- Configuration (override via environment before calling) ----
if not defined TAG_BASE set TAG_BASE=y-mp3
if not defined AMD64_TAG set AMD64_TAG=%TAG_BASE%:latest
if not defined ARMV7_TAG set ARMV7_TAG=%TAG_BASE%:pi
if not defined MULTI_TAG set MULTI_TAG=%TAG_BASE%:multi
REM Set PUSH=1 to push images (requires docker login)
if not defined PUSH set PUSH=0
REM Set REGISTRY (e.g. myuser or ghcr.io/myorg) if pushing to a namespace
REM Example: set REGISTRY=mydockeruser

REM ---- Detect Docker ----
docker version >NUL 2>&1 || (
  echo [ERROR] Docker is not available. Install / start Docker Desktop first.
  exit /b 1
)

REM ---- Ensure buildx is available ----
docker buildx version >NUL 2>&1 || (
  echo [ERROR] Docker buildx not found. Ensure Docker Desktop experimental features are enabled.
  exit /b 1
)

REM ---- Select / Create builder ----
set BUILDER_NAME=ymp3builder
docker buildx inspect %BUILDER_NAME% >NUL 2>&1 || (
  echo [INFO] Creating buildx builder '%BUILDER_NAME%'...
  docker buildx create --name %BUILDER_NAME% --driver docker-container --use || (
    echo [ERROR] Failed to create buildx builder.
    exit /b 1
  )
)
echo [INFO] Using buildx builder: %BUILDER_NAME%

REM ---- Show summary ----
echo --------------------------------------------------
echo  Building images:
echo    AMD64  -> %AMD64_TAG%
echo    ARMv7  -> %ARMV7_TAG%
if "%PUSH%"=="1" (
  if defined REGISTRY echo    Registry prefix: %REGISTRY%
  echo    (Images will be pushed after build)
) else (
  echo    (Local build only; not pushing)
)
echo --------------------------------------------------

REM Optional registry prefix handling
set AMD64_REF=%AMD64_TAG%
set ARMV7_REF=%ARMV7_TAG%
set MULTI_REF=%MULTI_TAG%
if defined REGISTRY (
  REM Replace tag base with registry prefix if TAG_BASE did not already include it
  for /f "tokens=1,2 delims=:" %%A in ("%AMD64_TAG%") do set AMD64_REF=%REGISTRY%/%%A:%%B
  for /f "tokens=1,2 delims=:" %%A in ("%ARMV7_TAG%") do set ARMV7_REF=%REGISTRY%/%%A:%%B
  for /f "tokens=1,2 delims=:" %%A in ("%MULTI_TAG%") do set MULTI_REF=%REGISTRY%/%%A:%%B
)

REM ---- Build AMD64 Image ----
echo [STEP] Building AMD64 image: %AMD64_REF%
docker buildx build ^
  --platform linux/amd64 ^
  -f Dockerfile ^
  -t %AMD64_REF% ^
  --progress=auto ^
  --load . || (
    echo [ERROR] AMD64 build failed.
    exit /b 1
  )
echo [OK] AMD64 image built.

REM ---- Build ARMv7 Image ----
echo [STEP] Building ARMv7 image: %ARMV7_REF%
docker buildx build ^
  --platform linux/arm/v7 ^
  -f Dockerfile.pi ^
  -t %ARMV7_REF% ^
  --progress=auto ^
  --load . || (
    echo [ERROR] ARMv7 build failed.
    exit /b 1
  )
echo [OK] ARMv7 image built.

REM ---- Optional Push ----
if "%PUSH%"=="1" (
  echo [STEP] Pushing images...
  docker push %AMD64_REF% || (echo [ERROR] Failed to push %AMD64_REF% & exit /b 1)
  docker push %ARMV7_REF% || (echo [ERROR] Failed to push %ARMV7_REF% & exit /b 1)

  REM Create multi-arch manifest (optional convenience tag)
  echo [STEP] Creating multi-arch manifest: %MULTI_REF%
  docker manifest create %MULTI_REF% %AMD64_REF% %ARMV7_REF% || (echo [ERROR] Manifest create failed & exit /b 1)
  docker manifest push %MULTI_REF% || (echo [ERROR] Manifest push failed & exit /b 1)
)

echo --------------------------------------------------
echo  Build complete!
echo  Local images:
docker images | find "%TAG_BASE%"
echo.
echo  Run (AMD64): docker run -p 3000:3000 %AMD64_REF%
echo  Run (ARMv7): docker run -p 3000:3000 %ARMV7_REF%
echo.
if "%PUSH%"=="1" (
  echo  Pulled (multi-arch): docker pull %MULTI_REF%
)
echo --------------------------------------------------

endlocal

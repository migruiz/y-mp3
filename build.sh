#!/bin/bash

# Build and run the Docker container
# Supports both x86_64 and Raspberry Pi (ARMv7) builds

ARCHITECTURE="${1:-amd64}"

if [ "$ARCHITECTURE" = "pi" ] || [ "$ARCHITECTURE" = "arm" ]; then
    echo "Building Docker image for Raspberry Pi (ARMv7)..."
    docker build -f Dockerfile.pi -t y-mp3:pi .
    IMAGE_NAME="y-mp3:pi"
    CONTAINER_NAME="y-mp3-pi"
else
    echo "Building Docker image for x86_64/AMD64..."
    docker build -t y-mp3:latest .
    IMAGE_NAME="y-mp3:latest"
    CONTAINER_NAME="y-mp3-app"
fi

if [ $? -eq 0 ]; then
    echo ""
    echo "Build successful!"
    echo ""
    echo "Image built: $IMAGE_NAME"
    echo ""
    echo "To run the container, use:"
    echo "  docker run -p 3000:3000 $IMAGE_NAME"
    echo ""
    echo "Or run it in detached mode:"
    echo "  docker run -d -p 3000:3000 --name $CONTAINER_NAME $IMAGE_NAME"
    echo ""
    if [ "$ARCHITECTURE" = "pi" ] || [ "$ARCHITECTURE" = "arm" ]; then
        echo "Note: This image is built for ARM/Raspberry Pi"
        echo "Build time on Raspberry Pi can take 20-30 minutes"
    fi
else
    echo ""
    echo "Build failed!"
    exit 1
fi

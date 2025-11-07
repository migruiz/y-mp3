#!/bin/bash

# Build and run the Docker container

echo "Building Docker image..."
docker build -t y-mp3:latest .

if [ $? -eq 0 ]; then
    echo "Build successful!"
    echo ""
    echo "To run the container, use:"
    echo "  docker run -p 3000:3000 y-mp3:latest"
    echo ""
    echo "Or run it in detached mode:"
    echo "  docker run -d -p 3000:3000 --name y-mp3-app y-mp3:latest"
else
    echo "Build failed!"
    exit 1
fi

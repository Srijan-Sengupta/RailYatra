#!/bin/bash

cd ~/RailYatra

echo "Pulling latest code..."
git pull

echo "Rebuilding Docker images..."
sudo podman-compose down
sleep 1
sudo podman-compose up -d --build

echo "Deployment complete."

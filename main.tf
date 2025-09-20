terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
    }
  }
}

provider "docker" {  
  host    = "npipe:////.//pipe//docker_engine"
}

resource "docker_network" "private_network" {
  name = "user_app_network"
  ipam_config {
    subnet = "172.20.0.0/24"
  }
}

resource "docker_volume" "postgres_data" {
  name = "user_app_postgres_data"
}

resource "docker_container" "db" {
  name  = "user_app_db"
  image = "postgres:13-alpine"
  restart = "always"

  networks_advanced {
    name = docker_network.private_network.name
    ipv4_address = "172.20.0.10"
  }

  env = [
    "POSTGRES_USER=tu_usuario",
    "POSTGRES_PASSWORD=tu_contraseña",
    "POSTGRES_DB=tu_base_de_datos"
  ]

  volumes {
    host_path = "D:/Edu/OneDrive/Documentos/Github/prueba_jelou/init.sql"
    container_path = "/docker-entrypoint-initdb.d/init.sql"
    read_only = true
  }

  volumes {
    volume_name = docker_volume.postgres_data.name
    container_path = "/var/lib/postgresql/data"
  }

  healthcheck {
    test = ["CMD-SHELL", "pg_isready -U tu_usuario -d tu_base_de_datos"]
    interval = "10s"
    timeout = "5s"
    retries = 5
  }
}

resource "docker_container" "app" {
  name  = "user_app_node"
  image = docker_image.app.name
  restart = "always"

  ports {
    internal = 3000
    external = 3000
  }

  networks_advanced {
    name = docker_network.private_network.name
  }

  env = [
    "DATABASE_URL=postgres://tu_usuario:tu_contraseña@172.20.0.10:5432/tu_base_de_datos"
  ]

  depends_on = [docker_container.db]
}

resource "docker_image" "app" {
  name = "user_app_node:latest"
  build {
    context = "."
    dockerfile = "Dockerfile"
  }
}
# Guía de Despliegue en la Nube

Esta guía describe los pasos para desplegar la aplicación Casa de Cambio Digital en la nube usando AWS como proveedor de ejemplo. Los pasos pueden adaptarse a otros proveedores como Google Cloud Platform, Azure, o DigitalOcean.

## Arquitectura de Despliegue

```
Internet → Load Balancer → ECS Fargate → MongoDB Atlas
```

## Prerrequisitos

- Cuenta de AWS con permisos de administrador
- AWS CLI configurado
- Docker instalado localmente
- MongoDB Atlas account (o instancia de MongoDB en la nube)

## Paso 1: Configurar Base de Datos

### Opción A: MongoDB Atlas (Recomendado)

1. **Crear cluster en MongoDB Atlas**
   - Ir a [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Crear un cluster gratuito
   - Configurar red de acceso (0.0.0.0/0 para prototipo)
   - Crear usuario de base de datos

2. **Obtener string de conexión**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/casa_cambio?retryWrites=true&w=majority
   ```

### Opción B: MongoDB en EC2

1. **Crear instancia EC2**
   ```bash
   aws ec2 run-instances \
     --image-id ami-0c02fb55956c7d316 \
     --instance-type t3.micro \
     --key-name your-key-pair \
     --security-groups your-security-group
   ```

2. **Instalar MongoDB**
   ```bash
   # Conectar a la instancia
   ssh -i your-key.pem ec2-user@your-instance-ip

   # Instalar MongoDB
   sudo yum update -y
   sudo yum install -y mongodb-server
   sudo service mongod start
   sudo chkconfig mongod on
   ```

## Paso 2: Crear Repositorio ECR

1. **Crear repositorio ECR**
   ```bash
   aws ecr create-repository --repository-name casa-cambio-api
   ```

2. **Obtener URL del repositorio**
   ```bash
   aws ecr describe-repositories --repository-names casa-cambio-api
   ```

## Paso 3: Construir y Subir Imagen Docker

1. **Autenticar Docker con ECR**
   ```bash
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com
   ```

2. **Construir imagen**
   ```bash
   docker build -t casa-cambio-api .
   ```

3. **Etiquetar imagen**
   ```bash
   docker tag casa-cambio-api:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/casa-cambio-api:latest
   ```

4. **Subir imagen**
   ```bash
   docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/casa-cambio-api:latest
   ```

## Paso 4: Configurar ECS Cluster

1. **Crear cluster ECS**
   ```bash
   aws ecs create-cluster --cluster-name casa-cambio-cluster
   ```

2. **Crear task definition**
   ```json
   {
     "family": "casa-cambio-task",
     "networkMode": "awsvpc",
     "requiresCompatibilities": ["FARGATE"],
     "cpu": "256",
     "memory": "512",
     "executionRoleArn": "arn:aws:iam::YOUR_ACCOUNT_ID:role/ecsTaskExecutionRole",
     "containerDefinitions": [
       {
         "name": "casa-cambio-api",
         "image": "YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/casa-cambio-api:latest",
         "portMappings": [
           {
             "containerPort": 3000,
             "protocol": "tcp"
           }
         ],
         "environment": [
           {
             "name": "NODE_ENV",
             "value": "production"
           },
           {
             "name": "PORT",
             "value": "3000"
           },
           {
             "name": "MONGODB_URI",
             "value": "mongodb+srv://username:password@cluster.mongodb.net/casa_cambio?retryWrites=true&w=majority"
           },
           {
             "name": "JWT_SECRET",
             "value": "your-super-secret-jwt-key-change-in-production"
           },
           {
             "name": "EXTERNAL_API_URL",
             "value": "https://api.test.cambioseguro.com/api/v1.1/config/rates"
           }
         ],
         "logConfiguration": {
           "logDriver": "awslogs",
           "options": {
             "awslogs-group": "/ecs/casa-cambio-api",
             "awslogs-region": "us-east-1",
             "awslogs-stream-prefix": "ecs"
           }
         }
       }
     ]
   }
   ```

3. **Registrar task definition**
   ```bash
   aws ecs register-task-definition --cli-input-json file://task-definition.json
   ```

## Paso 5: Configurar VPC y Security Groups

1. **Crear VPC (si no existe)**
   ```bash
   aws ec2 create-vpc --cidr-block 10.0.0.0/16
   ```

2. **Crear subnets**
   ```bash
   aws ec2 create-subnet --vpc-id vpc-12345678 --cidr-block 10.0.1.0/24 --availability-zone us-east-1a
   aws ec2 create-subnet --vpc-id vpc-12345678 --cidr-block 10.0.2.0/24 --availability-zone us-east-1b
   ```

3. **Crear security group**
   ```bash
   aws ec2 create-security-group \
     --group-name casa-cambio-sg \
     --description "Security group for Casa de Cambio API" \
     --vpc-id vpc-12345678
   ```

4. **Configurar reglas de seguridad**
   ```bash
   # Permitir HTTP
   aws ec2 authorize-security-group-ingress \
     --group-id sg-12345678 \
     --protocol tcp \
     --port 80 \
     --cidr 0.0.0.0/0

   # Permitir HTTPS
   aws ec2 authorize-security-group-ingress \
     --group-id sg-12345678 \
     --protocol tcp \
     --port 443 \
     --cidr 0.0.0.0/0
   ```

## Paso 6: Crear Application Load Balancer

1. **Crear load balancer**
   ```bash
   aws elbv2 create-load-balancer \
     --name casa-cambio-alb \
     --subnets subnet-12345678 subnet-87654321 \
     --security-groups sg-12345678
   ```

2. **Crear target group**
   ```bash
   aws elbv2 create-target-group \
     --name casa-cambio-tg \
     --protocol HTTP \
     --port 3000 \
     --vpc-id vpc-12345678 \
     --target-type ip \
     --health-check-path /health
   ```

3. **Crear listener**
   ```bash
   aws elbv2 create-listener \
     --load-balancer-arn arn:aws:elasticloadbalancing:us-east-1:YOUR_ACCOUNT_ID:loadbalancer/app/casa-cambio-alb/1234567890123456 \
     --protocol HTTP \
     --port 80 \
     --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:us-east-1:YOUR_ACCOUNT_ID:targetgroup/casa-cambio-tg/1234567890123456
   ```

## Paso 7: Crear ECS Service

1. **Crear service**
   ```bash
   aws ecs create-service \
     --cluster casa-cambio-cluster \
     --service-name casa-cambio-service \
     --task-definition casa-cambio-task:1 \
     --desired-count 2 \
     --launch-type FARGATE \
     --network-configuration "awsvpcConfiguration={subnets=[subnet-12345678,subnet-87654321],securityGroups=[sg-12345678],assignPublicIp=ENABLED}" \
     --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:us-east-1:YOUR_ACCOUNT_ID:targetgroup/casa-cambio-tg/1234567890123456,containerName=casa-cambio-api,containerPort=3000"
   ```

## Paso 8: Configurar CloudWatch Logs

1. **Crear log group**
   ```bash
   aws logs create-log-group --log-group-name /ecs/casa-cambio-api
   ```

2. **Configurar política de retención**
   ```bash
   aws logs put-retention-policy \
     --log-group-name /ecs/casa-cambio-api \
     --retention-in-days 30
   ```

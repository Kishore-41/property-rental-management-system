# Stage 1: Build JAR with Maven
FROM maven:3.9.9-eclipse-temurin-17-alpine AS build
WORKDIR /app

# Configure Maven settings to use Google Maven Central mirror and prevent HTTP 429 rate limiting
RUN printf '<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0"\n\
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n\
  xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.0.0 http://maven.apache.org/xsd/settings-1.0.0.xsd">\n\
  <mirrors>\n\
    <mirror>\n\
      <id>google-maven-central</id>\n\
      <name>Google Maven Central Mirror</name>\n\
      <url>https://maven-central.storage-download.googleapis.com/maven2</url>\n\
      <mirrorOf>central</mirrorOf>\n\
    </mirror>\n\
  </mirrors>\n\
</settings>\n' > /tmp/settings.xml

# Cache dependencies with rate limit mitigations
COPY pom.xml .
RUN mvn dependency:go-offline -B -s /tmp/settings.xml \
    -Dmaven.artifact.threads=2 \
    -Dmaven.wagon.http.retryHandler.count=5

# Copy source and package
COPY src ./src
RUN mvn clean package -DskipTests -B -s /tmp/settings.xml \
    -Dmaven.artifact.threads=2 \
    -Dmaven.wagon.http.retryHandler.count=5

# Stage 2: Minimal JRE Runtime
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Add non-root system user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=build /app/target/*.jar app.jar
RUN chown -R appuser:appgroup /app

USER appuser

ENV PORT=10000
EXPOSE 10000

# Optimize JVM for container memory limits
ENTRYPOINT ["sh", "-c", "java -XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -Dserver.port=${PORT} -jar app.jar"]

## Builder
FROM docker.io/library/gradle:jdk17-ubi9 AS build
LABEL authors="srijan"

WORKDIR /app
COPY . .

RUN gradle clean build -x test

FROM docker.io/library/gradle:jdk17-ubi9
LABEL authors="srijan"
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]



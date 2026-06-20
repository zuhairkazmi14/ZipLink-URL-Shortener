# API Specification

ZipLink exposes a RESTful API for session control, link shortening, analytics retrieval, and link deletion.

---

## 1. Authentication Endpoints

### Register User
- **Method & Route**: `POST /api/v1/auth/register`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "strongpassword123"
  }
  ```
- **Responses**:
  - `201 Created`: User successfully registered.
  - `400 Bad Request`: Email already taken or invalid inputs.

### Login User
- **Method & Route**: `POST /api/v1/auth/login`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "strongpassword123"
  }
  ```
- **Responses**:
  - `200 OK`: Returns Access Token, and sets `refreshToken` in HTTP-Only Cookie.
    ```json
    {
      "accessToken": "eyJhbGciOiJIUzI1...",
      "user": { "id": "uuid-here", "email": "user@example.com" }
    }
    ```
  - `401 Unauthorized`: Invalid credentials.

---

## 2. URL Endpoints

### Shorten URL
- **Method & Route**: `POST /api/v1/urls`
- **Headers**:
  - `Authorization: Bearer <accessToken>` (Optional)
- **Request Body**:
  ```json
  {
    "url": "https://deepmind.google",
    "customAlias": "gemini",
    "expiresAt": "2026-07-21T00:00:00.000Z"
  }
  ```
- **Responses**:
  - `201 Created`: URL shortened.
  - `400 Bad Request`: Invalid URL format, custom alias taken, or expiration date in past.
- **Rate Limit**: 30 requests per minute per IP.

### List User URLs
- **Method & Route**: `GET /api/v1/urls`
- **Headers**:
  - `Authorization: Bearer <accessToken>` (Mandatory)
- **Responses**:
  - `200 OK`: Returns array of URL objects.
  - `401 Unauthorized`: Token missing or invalid.

### Get URL/User Analytics
- **Method & Route**: `GET /api/v1/urls/analytics`
- **Headers**:
  - `Authorization: Bearer <accessToken>` (Mandatory)
- **Query Params**:
  - `shortCode` (Optional): If provided, returns stats for that link. If omitted, returns aggregated dashboard stats.
- **Responses**:
  - `200 OK`: Analytics data structure.

### Delete URL
- **Method & Route**: `DELETE /api/v1/urls/:id`
- **Headers**:
  - `Authorization: Bearer <accessToken>` (Mandatory)
- **Responses**:
  - `200 OK`: URL deleted.
  - `400 Bad Request`: URL not found or unauthorized.

---

## 3. Redirection Endpoint

### Resolve Short Code
- **Method & Route**: `GET /:shortCode`
- **Responses**:
  - `302 Found`: Redirects to destination.
  - `404 Not Found`: Short URL does not exist or has expired.
- **Rate Limit**: 200 requests per minute per IP.

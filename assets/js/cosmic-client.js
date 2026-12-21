/**
 * Cosmic Backend REST API Client
 * Handles authentication, user management, and CRUD operations
 */
class CosmicClient {
  constructor(projectId) {
    this.projectId = projectId;
    this.apiKey = null;
    this.baseUrl = 'https://api.cosmic-backend.com/v1';
    this.authToken = null;
  }

  async initialize() {
    // Get API key from project settings
    const apiKey = await tools['cosmic-backend'].create_api_key({
      project_id: this.projectId,
      name: 'posebox-client',
      scopes: ['read', 'write'],
      rate_limit_per_minute: 100,
      rate_limit_per_minute: 120
    });
    this.apiKey = apiKey;
  }

  async login(email, password) {
    // For Cosmic Backend, we need to use the auth endpoint
    const response = await fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Login failed: ${error.message || 'Unknown error'}`);
    }

    const data = await response.json();
    this.authToken = data.token;
    return data;
  }

  async register(name, email, password) {
    const response = await fetch(`${this.baseUrl}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({ name, email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Registration failed: ${error.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data;
  }

  async getUser() {
    const response = await fetch(`${this.baseUrl}/users/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to get user profile');
    }

    return await response.json();
  }

  async listUsers() {
    const response = await fetch(`${this.baseUrl}/users`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to list users');
    }

    return await response.json();
  }

  async insertRow(tableName, data) {
    const response = await fetch(`${this.baseUrl}/rest/insert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        project_id: this.projectId,
        table_name: tableName,
        data: data
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Failed to insert: ${error.message}`);
    }

    return await response.json();
  }
}

// Usage example:
// const client = new CosmicClient('your-project-id');
// await client.initialize();
// await client.login('user@email.com', 'password');
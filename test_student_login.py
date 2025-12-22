import requests
import json

# Test student login endpoint
url = "http://localhost:8000/auth/student-login"
data = {
    "enrollment_number": "01",
    "section": "MCA"
}

print("Testing student login endpoint...")
print(f"URL: {url}")
print(f"Data: {json.dumps(data, indent=2)}")
print("\nSending request...")

try:
    response = requests.post(url, json=data)
    print(f"\nStatus Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
except Exception as e:
    print(f"\nError: {str(e)}")
    print(f"Response text: {response.text if 'response' in locals() else 'No response'}")

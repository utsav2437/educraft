import requests

url = input("Enter video URL: ")

res = requests.post("http://localhost:8000/transcript", json={"url": url})
print(res.json())

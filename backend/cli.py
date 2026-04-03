import requests
import sys

def main():
    print("🎥 EduCraft CLI Tool")
    url = input("Enter video URL: ")

    try:
        res = requests.post("http://localhost:8000/transcript", json={"url": url})
        res.raise_for_status()
        
        data = res.json()
        print("\n✅ Transcript Extracted Successfully!\n")
        print(data.get("transcript", "")[:500] + "...\n")
        
        # Optionally extract concepts
        print("Extracting concepts...")
        res_concepts = requests.post("http://localhost:8000/concepts", json={"text": data.get("transcript", "")[:2000]})
        if res_concepts.status_code == 200:
            print(f"Concepts: {res_concepts.json().get('concepts')}")
        
    except requests.exceptions.RequestException as e:
        print(f"Error accessing API: {e}")

if __name__ == "__main__":
    main()

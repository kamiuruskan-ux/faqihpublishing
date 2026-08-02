import json

def repair():
    try:
        with open("firestore_dump.json", "r", encoding="utf-8", errors="ignore") as f:
            text = f.read()

        print("Original text length:", len(text))
        # Find where books array starts
        books_idx = text.find('"books": [')
        if books_idx == -1:
            print("books array not found")
            return

        # Find the last completed book object ending before truncation
        # A completed book object ends with '    }'
        last_obj_end = text.rfind('    }')
        while last_obj_end > books_idx:
            candidate = text[:last_obj_end + 5] + "\n  ]\n}"
            try:
                data = json.loads(candidate)
                print(f"Success! Parsed JSON with {len(data['books'])} books.")
                with open("firestore_dump.json", "w", encoding="utf-8") as out:
                    json.dump(data, out, indent=2)
                return
            except Exception as e:
                # Try previous '    }'
                last_obj_end = text.rfind('    }', 0, last_obj_end)

        print("Could not parse JSON even after trimming.")
    except Exception as e:
        print("Error during repair:", e)

repair()

from PIL import Image, ImageDraw, ImageFont
import os

img = Image.new('RGB', (400, 200), color=(255, 255, 255))
d = ImageDraw.Draw(img)

text = """
1001 John Present
1002 Jane Absent
1003 Alice Present
1004 Bob Absent
"""

try:
    font = ImageFont.truetype("arial.ttf", 20)
except Exception:
    font = ImageFont.load_default()

d.text((10, 10), text, fill=(0, 0, 0), font=font)

save_path = os.path.join(os.getcwd(), 'sample_attendance.png')
img.save(save_path)
print(f"Image saved to: {save_path}")

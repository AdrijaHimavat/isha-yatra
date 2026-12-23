# Voices for "A cow just cancelled Christmas": two free offline Kokoro voices (Apache 2.0). usage: voice.py MODELDIR WHISPERDIR OUTDIR -> <id>.wav (24 kHz) + words.json
import sys, os
SRC = open(os.path.dirname(os.path.abspath(__file__)) + '/../../save-santa/src/voice.py').read()
a, b = SRC.index("L = ["), SRC.index("out = {}")
LINES = """L = [('a1', SA, 1.12, .9, "Hey! That's my map!", "HEY! That's my MAP!"), ('b1', NW, 1.18, 1, 'A cow just cancelled Christmas!', 'A cow just cancelled Christmas!'),
 ('a2', SA, 1.1, .92, 'No map.', 'No map.'), ('a3', SA, 1.1, .92, 'No reindeer. Just... cows.', 'No reindeer. Just… cows.'),
 ('b2', NW, 1.12, 1, 'Find him. Before Christmas does!', 'Find him. Before Christmas does!'), ('b3', NW, 1.12, 1, 'Follow his presents. Check the map.', 'Follow his presents. Check the map.'),
 ('a4', SA, .9, .92, 'Aah. Quiet.', 'Aah… quiet.'), ('b4', NW, 1.12, 1, 'Save Santa! Play free, link in bio.', 'Save Santa! Play free, link in bio.'),
 ('a5', SA, 1.25, .86, 'Hey! My map!', 'HEY! My MAP!'), ('a6', SA, 1.35, .9, '/hˈɔʊ! hˈɔʊ! hˈɔʊ!/', 'Ho ho ho!')]
"""
exec(SRC[:a] + LINES + SRC[b:].replace("say.lstrip('/')", "say.strip('/')"))

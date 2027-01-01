"""Saving a finished file, with the once in twenty clean up forced to run. python stashtest.py"""
import datetime, types
import app

gone, kept = [], {}
def blob(n, age=0):
    return types.SimpleNamespace(name=n, metadata=None, time_created=datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(seconds=age),
                                 upload_from_string=lambda d, k: kept.update({n: d}), delete=lambda: gone.append(n))
app.bucket = lambda: types.SimpleNamespace(blob=blob, list_blobs=lambda prefix, max_results: [blob("agent/old", 9000), blob("agent/new", 60)])
app.secrets.randbelow = lambda n: 0
app.stash("x", "image/png", "a.png", b"1")
assert kept == {"agent/x": b"1"} and gone == ["agent/old"], (kept, gone)
print("saved files and their clean up are good")

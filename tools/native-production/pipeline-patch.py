"""Read a saved GetPipeline JSON; emit a candidate only. Never calls AWS."""
import sys,json,pathlib
from protocol import patch_pipeline
v=json.loads(pathlib.Path(sys.argv[1]).read_text());p=v.get('pipeline',v);out={'pipeline':patch_pipeline(p)}
pathlib.Path(sys.argv[2]).write_text(json.dumps(out,indent=2));print(json.dumps({'state':'CANDIDATE_ONLY','output':sys.argv[2],'awsWrites':0}))

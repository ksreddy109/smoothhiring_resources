"""Root-only fixed-role STS broker. No role/path arguments and no credential logging."""
import datetime,grp,json,os,pathlib,stat,subprocess,tempfile
ROLE='arn:aws:iam::507071832009:role/cms-production-snapshot-producer'
ROOT=pathlib.Path('/run/smoothhiring-cms-producer')
AWS='/usr/bin/aws'
def clean_environment():
 return {'PATH':'/usr/local/bin:/usr/bin:/bin','HOME':'/nonexistent','AWS_REGION':'us-east-1','AWS_DEFAULT_REGION':'us-east-1','AWS_CONFIG_FILE':'/dev/null','AWS_SHARED_CREDENTIALS_FILE':'/dev/null','AWS_EC2_METADATA_DISABLED':'false','AWS_STS_REGIONAL_ENDPOINTS':'regional','HTTP_PROXY':'http://127.0.0.1:3199','HTTPS_PROXY':'http://127.0.0.1:3199','NO_PROXY':'127.0.0.1,localhost,169.254.169.254,fd00:ec2::254'}
def expiration(value):
 d=datetime.datetime.fromisoformat(value.replace('Z','+00:00'))
 if d.tzinfo is None:raise ValueError('TIMEZONE_REQUIRED')
 return d.timestamp()
def validated_credentials(result,now):
 c=result.get('Credentials',{});end=expiration(c.get('Expiration',''))
 if not(c.get('AccessKeyId','').startswith('ASIA')and len(c['AccessKeyId'])==20 and len(c.get('SecretAccessKey',''))==40 and 16<=len(c.get('SessionToken',''))<=16384 and now+300<end<=now+960):raise ValueError('INVALID_SHORT_LIVED_SESSION')
 if any('\n'in c[k]or'\r'in c[k]for k in ['AccessKeyId','SecretAccessKey','SessionToken']):raise ValueError('INVALID_SESSION_ENCODING')
 return c,end
def secure_directory(root,uid,gid):
 st=root.lstat()
 if not stat.S_ISDIR(st.st_mode)or st.st_uid!=uid or st.st_gid!=gid or stat.S_IMODE(st.st_mode)!=0o750:raise ValueError('UNSAFE_CREDENTIAL_DIRECTORY')
def atomic_file(root,name,value,uid,gid):
 fd,p=tempfile.mkstemp(prefix='.'+name+'-',dir=root)
 try:
  os.fchmod(fd,0o640);os.fchown(fd,uid,gid)
  with os.fdopen(fd,'w')as h:h.write(value);h.flush();os.fsync(h.fileno())
  os.replace(p,root/name)
  d=os.open(root,os.O_RDONLY|os.O_DIRECTORY)
  try:os.fsync(d)
  finally:os.close(d)
 finally:
  if os.path.exists(p):os.unlink(p)
def store_session(root,result,now,uid,gid):
 secure_directory(root,uid,gid);c,end=validated_credentials(result,now)
 ini='[cms-production-producer]\naws_access_key_id='+c['AccessKeyId']+'\naws_secret_access_key='+c['SecretAccessKey']+'\naws_session_token='+c['SessionToken']+'\n'
 # Credentials become visible before metadata: a partial failure can only keep the
 # older expiry fence, never extend access beyond the actual STS expiry.
 atomic_file(root,'credentials',ini,uid,gid)
 atomic_file(root,'expiration.json',json.dumps({'version':'cms-producer-session.v1','roleArn':ROLE,'expiresAt':end}),uid,gid)
 return end
def main():
 if os.geteuid()!=0:raise PermissionError('ROOT_BROKER_REQUIRED')
 gid=grp.getgrnam('cmsprodbridge').gr_gid;secure_directory(ROOT,0,gid)
 binary=pathlib.Path(AWS).resolve(strict=True)
 for p in [binary,*binary.parents]:
  st=p.stat()
  if st.st_uid!=0 or st.st_mode&0o022:raise PermissionError('UNSAFE_AWS_EXECUTABLE_PATH')
 result=subprocess.run([AWS,'sts','assume-role','--role-arn',ROLE,'--role-session-name','cms-production-bridge','--duration-seconds','900','--region','us-east-1','--endpoint-url','https://sts.us-east-1.amazonaws.com','--output','json'],env=clean_environment(),capture_output=True,text=True,timeout=30)
 if result.returncode:raise RuntimeError('FIXED_ROLE_ASSUME_FAILED')
 end=store_session(ROOT,json.loads(result.stdout),datetime.datetime.now(datetime.timezone.utc).timestamp(),0,gid)
 print(json.dumps({'state':'SHORT_SESSION_REFRESHED','expiresAt':end,'roleArn':ROLE}))
if __name__=='__main__':
 try:main()
 except Exception as e:
  print(json.dumps({'state':'CREDENTIAL_REFRESH_FAILED','errorType':type(e).__name__}));raise SystemExit(1)

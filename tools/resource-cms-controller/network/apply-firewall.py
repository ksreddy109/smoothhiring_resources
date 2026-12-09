"""Atomic dedicated OUTPUT subchain: preserve prior egress; new HTTPS only proxy UID."""
import subprocess,json,pathlib,pwd,fcntl,ipaddress
root=pathlib.Path('/opt/resource-cms/shared/network');uid=pwd.getpwnam('resourcecmsproxy').pw_uid;allowed=json.loads((root/'prior-https-cidrs.json').read_text())
for value in allowed:
 network=ipaddress.ip_network(value);assert network.prefixlen>0 and network.version==4
lock=open('/run/resource-cms-firewall.lock','w');fcntl.flock(lock,fcntl.LOCK_EX)
chain='RESOURCE_CMS_HTTPS';lines=['*filter',':'+chain+' - [0:0]','-F '+chain,'-A '+chain+' -m conntrack --ctstate ESTABLISHED,RELATED -j RETURN','-A '+chain+' -o lo -j RETURN']
lines+=['-A '+chain+' -d '+cidr+' -j RETURN' for cidr in allowed]
lines+=['-A '+chain+' -m owner --uid-owner '+str(uid)+' -j RETURN','-A '+chain+' -p tcp -j REJECT --reject-with tcp-reset','COMMIT','']
subprocess.run(['iptables-restore','--noflush'],input='\n'.join(lines),text=True,check=True)
jump=['OUTPUT','-p','tcp','--dport','443','-j',chain]
if subprocess.run(['iptables','-C',*jump],capture_output=True).returncode:subprocess.run(['iptables','-I','OUTPUT','1',*jump[1:]],check=True)
print(json.dumps({'chain':chain,'priorHttpsDestinationsPreserved':len(allowed),'newDirectHttps':'rejected except dedicated nologin proxy uid','proxyUid':uid,'hostDnsChanged':False}))

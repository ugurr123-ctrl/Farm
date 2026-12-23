import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';

// Runtime JS/CSS/native packages observed in Famivelle and their runtime
// transitive helpers. Build-only dependencies are not declared as app content.
export const runtimeLicenses = [
  ['lucide-react',['LICENSE']],
  ['react',['LICENSE']],
  ['react-dom',['LICENSE']],
  ['scheduler',['LICENSE']],
  ['motion',['LICENSE.md']],
  ['framer-motion',['LICENSE.md']],
  ['motion-dom',['LICENSE.md']],
  ['motion-utils',['LICENSE.md']],
  ['tslib',['LICENSE.txt','CopyrightNotice.txt']],
  ['@capacitor/core',['LICENSE']],
  ['@capacitor/ios',['LICENSE']],
  ['tailwindcss',['LICENSE']],
];
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(path.join(root,p),'utf8').replace(/\r\n/g,'\n');
const publicDir=path.join(root,'public','licenses');
export const noticePath=path.join(publicDir,'THIRD_PARTY_NOTICES.txt');

export function composeNotices(){
  const lock=JSON.parse(read('package-lock.json'));
  const sections=[
    'FAMIVELLE — THIRD-PARTY SOFTWARE AND CONTENT NOTICES',
    'This notice reproduces the license and copyright texts supplied by the exact installed runtime packages. Fonts are separately licensed in Fraunces-OFL.txt and Plus-Jakarta-Sans-OFL.txt in this same folder.',
    'Apache Cordova compatibility portions in the Capacitor iOS SDK contain Apache-2.0 source headers. The upstream Apache Cordova license and notice are reproduced separately in this folder and below; this does not imply every upstream Cordova feature is used by Famivelle.',
    'Upstream attribution source: https://github.com/apache/cordova-ios/tree/4bb91edcd8b43a569e1d3ec891a4c5d2060136be',
  ];
  for(const [name,files] of runtimeLicenses){
    const entry='node_modules/'+name;
    const pkg=JSON.parse(read(entry+'/package.json'));
    if(pkg.name!==name||pkg.version!==lock.packages[entry]?.version)throw Error('Installed runtime does not match lock: '+name);
    sections.push('=== '+name+' '+pkg.version+' ('+pkg.license+') ===');
    for(const f of files){
      const license=read(entry+'/'+f);
      if(license.trim().length<50)throw Error('Missing actual license: '+name+'/'+f);
      sections.push('--- '+f+' ---\n'+license.trimEnd());
    }
  }
  for(const file of ['Cordova-Apache-LICENSE.txt','Cordova-NOTICE.txt']){
    sections.push('=== '+file+' ===\n'+read('public/licenses/'+file).trimEnd());
  }
  return sections.join('\n\n')+'\n';
}

if(process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const content=composeNotices();
  if(process.argv.includes('--check')){
    if(read('public/licenses/THIRD_PARTY_NOTICES.txt')!==content)throw Error('Bundled license notice is stale');
  }else{writeFileSync(noticePath,content,'utf8');}
  console.log('Runtime license notices verified/generated: '+runtimeLicenses.length+' installed packages');
}

import {test} from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {mkdtempSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {activity,community} from "./community.mjs";
test("planet isolation, cooldown, counts, decay, limits and reopen",async()=>{
 const root=mkdtempSync(join(tmpdir(),"poaps-"));
 process.env.POAPS_DATA_DIR=root;
 await community({method:"GET",url:"/?id=2"},{writeHead:code=>assert.equal(code,200),end(){}},true);
 const path=join(root,"local.sqlite");
 let db=new DatabaseSync(path);
 assert.equal(activity(db,2,"A",100).health,70);
 assert.equal(activity(db,2,"A",129).retry,1);
 assert.equal(activity(db,5,null,129).contributions,0);
 assert.equal(activity(db,2,"A",130).players,1);
 assert.equal(activity(db,2,"B",130).players,2);
 db.close();
 db=new DatabaseSync(path);
 const data=activity(db,2,null,190);
 assert.equal(data.xp,30);
 assert.equal(data.health,79);
 for(let i=0;i<8;i++)activity(db,2,"C"+i,200);
 assert.equal(activity(db,2,null,200).health,100);
 assert.equal(activity(db,2,null,9000).health,20);
 db.close();
 try{rmSync(root,{recursive:true})}catch{}
});

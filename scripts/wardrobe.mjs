// A slot declares its save key, default (first choice), display label and group.
// The same catalog drives the picker, migration defaults and the sprite manifest.
export const groups = {
  身形:{
    gender:'体貌 female女 male男',build:'体格 regular匀称 slim轻盈 strong健壮',height:'身高 medium适中 tall高挑 petite娇小',
    ears:'耳形 human人类 elf精灵 fin海族',pose:'姿势 stand站立 stride迈步 guard戒备'
  },
  面容:{
    face:'脸型 classic鹅蛋 heart心形 angular棱角',jaw:'下颌 oval自然 narrow瘦削 wide方正',chin:'下巴 soft柔和 point尖翘 square平直',
    cheek:'颧骨 natural自然 sculpt高颧 blush绯红',forehead:'额头 normal标准 high高额 low低额',
    nose:'鼻型 natural自然 slim秀挺 broad宽鼻',mouthStyle:'表情 smile微笑 calm平静 grin开朗 surprised惊讶',
    lip:'唇色 natural原色 rose蔷薇 plum梅红',beard:'胡须 none无 trim短须 mustache八字 goatee山羊胡'
  },
  眉眼:{
    eyeShape:'眼型 round杏眼 gentle垂眸 sharp凤眼 wink眨眼',eyeSize:'眼睛 normal适中 small细长 large明亮',
    pupil:'瞳孔 round圆瞳 slit猫瞳 star星芒',lash:'睫毛 fine细密 wing飞扬 none素眼',
    browStyle:'眉形 soft自然 arch挑眉 determined剑眉 straight平眉',mark:'印记 none无 freckles雀斑 mole泪痣 scar伤疤 tattoo刺青 rune星纹'
  },
  发型:{
    hairStyle:'发型 swept侧分 spiky短发 bob齐肩 longbraid长辫 ponytail马尾 twintail双尾 curls卷发 wild凌乱 cascade长发 twist盘发 moon月华',
    fringe:'刘海 swept斜分 blunt平刘海 part中分 wisps碎发',pin:'发饰 none无 leaf金叶 flower山茶 crystal冰晶'
  },
  衣甲:{
    outfitStyle:'上衣 adventurer勘探服 warden板甲 scholar学者袍 leather皮甲 mail锁甲 azure星辰甲 shirt衬衣',
    shoulder:'护肩 steel银甲 fur毛领 gilt鎏金 none无',chest:'胸饰 strap斜肩带 crest徽章 none无',
    lower:'下装 trousers长裤 skirt战裙 shorts短裤 armor腿甲',knee:'护膝 steel钢甲 leather皮革 none无',
    belt:'腰带 buckle铜扣 sash绸带 none无',waist:'腰饰 flask药瓶 pouch挎包 key钥匙 none无'
  },
  手足:{
    gloves:'手套 glove皮手套 plate重铠 bare露指',bracer:'护臂 leather皮腕 steel臂甲 silk缠布 none无',
    ring:'戒指 none无 gold金戒 ruby红宝石',shoeStyle:'鞋履 boots长靴 greaves护胫甲 loafer短靴 sandal凉鞋',
    shin:'胫饰 none无 steel护胫 gild金边'
  },
  饰品:{
    hat:'头饰 none无 helmet矿灯盔 band束带 hood兜帽 crown王冠 hat旅人帽',
    faceAccessory:'面饰 none无 glasses圆框镜 monocle测距镜 earring耳坠 goggles风镜',
    earrings:'耳饰 none无 hoop金环 drop星坠',necklace:'项链 none无 pearl珍珠 jade翡翠',familiar:'浮饰 none无 wisp灵火 star星石'
  },
  背饰:{
    cape:'披风 long长披风 short短斗篷 none无',back:'背具 none无 pack行囊 quiver箭囊 wings羽翼 banner战旗 twin双剑'
  },
  武器:{
    toolStyle:'主手 pickaxe矿镐 sword长剑 great双手剑 dagger匕首 spear长矛 axe战斧 bow长弓 staff法杖 orb魔晶 lantern提灯 compass罗盘 none空手',
    offhand:'副手 none空手 shield盾牌 buckler圆盾',carry:'佩戴 hand手持 back背负'
  }
};
export const slots=[];
for(const [group,values] of Object.entries(groups)){
 for(const [key,entry] of Object.entries(values)){
  const [name,...pairs]=entry.split(' ');
  const options=Object.fromEntries(pairs.map(x=>x.match(/^([a-zA-Z]+)(.+)$/).slice(1)));
  slots.push({group,key,name,options,initial:Object.keys(options)[0]});
 }
}

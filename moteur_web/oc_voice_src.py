# Textes des voix (eleven_v4) : Bob en 8 morceaux (un par chapitre), Coco en un seul. Une réplique = un id de oc_lines.js.
import json, subprocess
TAGS = {
 'l0':'[whispers]','l1':'[dramatically]','l2':'[serious]','l4':'[confident]','l5':'[proud]','l6':'[mischievously]',
 'l7':'[curious]','l8':'[amused]','l9':'[confident]','l10':'[amused]','l11':'[confident]','l12':'[proud]','l13':'[mischievously]','l14':'[dramatically]','l16':'[mischievously]','l17':'[laughs]',
 'l18':'[serious]','l19':'[dramatically]','l20':'[serious]','l21':'[dramatically]','l23':'[amused]','l25':'[laughs]','l26':'[curious]','l27':'[excited]',
 'l28':'[serious]','l29':'[mischievously]','l30':'[whispers]','l32':'[confident]','l33':'[serious]','l34':'[sarcastic]','l36':'[amused]','l37':'[sarcastic]','l38':'[excited]','l39':'[happy]',
 'l40':'[serious]','l41':'[angry]','l42':'[mischievously]','l43':'[confident]','l44':'[confident]','l45':'[dramatically]','l47':'[serious]','l48':'[nervous]','l49':'[confident]','l50':'[whispers]','l51':'[sarcastic]','l52':'[whispers]','l53':'[dramatically]','l55':'[amused]',
 'l56':'[whispers]','l57':'[excited]','l58':'[excited]','l59':'[dramatically]','l60':'[serious]','l62':'[shouting]','l63':'[sad]','l64':'[serious]','l65':'[mischievously]','l66':'[whispers]','l67':'[dramatically]','l68':'[excited]','l69':'[dramatically]','l70':'[whispers]','l72':'[excited]','l73':'[excited]','l74':'[dramatically]','l75':'[serious]','l76':'[serious]','l77':'[mischievously]','l78':'[dramatically]','l80':'[sad]',
 'l81':'[serious]','l82':'[whispers]','l83':'[amused]','l85':'[serious]','l86':'[mischievously]','l87':'[laughs]','l88':'[sarcastic]','l89':'[curious]',
 'l90':'[confident]','l91':'[serious]','l92':'[sad]','l93':'[serious]','l94':'[sad]','l95':'[proud]','l96':'[mischievously]','l97':'[excited]',
 'l3':'[excited]','l15':'[scared]','l22':'[excited]','l24':'[confused]','l31':'[laughs]','l35':'[laughs]','l46':'[excited]','l54':'[excited]','l61':'[nervous]','l71':'[shouting]','l79':'[confused]','l84':'[scared]',
}
# remplacements de jeu dans une réplique (le texte affiché ne change pas)
INNER = {
 'l39': ("et la dernière de la sienne", "[sad] et la dernière de la sienne"),
 'l59': ("« Que le diable", "[shouting] « Que le diable"),
 'l67': ("« Ils sont tous morts ! »", "[shouting] « Ils sont tous morts ! »"),
 'l70': ("Maynard donne le signal", "[shouting] Maynard donne le signal"),
}
lines = json.loads(subprocess.check_output(['node', '-e', "global.window={};const fs=require('fs');eval(fs.readFileSync('oc_lines.js','utf8')+';console.log(JSON.stringify(LINES.map(l=>({id:l.id,who:l.who,text:l.text,chap:l.chap||null}))))')"]))
def say(L):
    tx = L['text']
    if L['id'] in INNER: a, b = INNER[L['id']]; tx = tx.replace(a, b)
    return (TAGS.get(L['id'], '') + ' ' + tx).strip()
chunks, cur = [], None
for L in lines:
    if L['who'] != 'bob': continue
    if L['chap'] is not None or cur is None: cur = {'name': 'bob%d' % len(chunks), 'voice': 'uiqgyPTTbqMIzt4t34Uc', 'ids': []}; chunks.append(cur)
    cur['ids'].append(L['id'])
coco = {'name': 'coco', 'voice': 'Y5gRXpOutKnKQg3SmkiA', 'ids': [L['id'] for L in lines if L['who'] == 'coco']}
byid = {L['id']: L for L in lines}
for c in chunks: c['prompt'] = ' [pause] '.join(say(byid[i]) for i in c['ids'])
coco['prompt'] = ' [long pause] '.join('[high voice] ' + say(byid[i]) for i in coco['ids'])
allc = chunks + [coco]
json.dump(allc, open('audio/oc/voice_chunks.json', 'w'), ensure_ascii=False, indent=1)
for c in allc: print(c['name'], len(c['ids']), 'répliques', len(c['prompt']), 'caractères')
print('total', sum(len(c['prompt']) for c in allc))

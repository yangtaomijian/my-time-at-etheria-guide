from html import escape, unescape
from pathlib import Path
import re

META = re.compile(r'^<meta (?:name|property)="((?:twitter|og):[^"]+)" content="([^"]*)">\n?', re.M)
DW_IMAGE = ()
ALT = {}
SUMMARIES = {('et', 'gm-differences.html'): ('辨认全汉化版，查看《女王驾到》的任务与奖励，以及和英文原版的区别。', None),
 ('et', 'memories.html'): ('查看回忆解锁条件、通关存档和回放方法。本页涉及后续剧情。',
                           'Check scene unlocks, saving after the ending and '
                           'replaying memories. Contains story spoilers.')}
SHORT_KT = {}

def copy_for(k, page, en, title, desc):
    if (k,page) in SUMMARIES:
        desc = SUMMARIES[k,page][en]
    if page == 'discussions.html':
        desc = ('Browse player discussions and reply on the original guide page. Comments may contain spoilers.'
                if en else '浏览玩家讨论，回到对应攻略页阅读和回复。留言可能涉及后续剧情。')
    if page == 'index.html':
        return title, desc
    if k == 'et' and en:
        title = title.split(' – My Time at Etheria')[0] + ' – My Time at Etheria · Official FINAL'
    return title, desc


def transform(k, rel, html):
    """Return HTML with only the share tags replaced. Keep excluded pages byte-identical."""
    head, sep, rest = html.partition('</head>')
    if not sep or 'property="og:title"' not in head or 'noindex' in head.lower():
        return html
    fields = META.findall(head)
    old = {key:unescape(value) for key,value in fields}
    assert len(old)==len(fields), (k,rel,'duplicate social field')
    en = rel.startswith('en/')
    page = rel.removeprefix('en/')
    title, desc = copy_for(k,page,en,old['og:title'],old['og:description'])
    image = DW_IMAGE[en] if k=='dw' else old['og:image']
    if 'og:image' in old:
        assert old['og:image']==old['twitter:image']==image
    alt = ALT[k][en] if k in ALT else old['og:image:alt']
    values = {
        'og:type':'website', 'og:url':old['og:url'],
        'og:site_name':old.get('og:site_name') or ('My Time at Etheria · Official FINAL' if en else '我的艾瑟瑞尔时光 · 全汉化版'),
        'og:locale':'en_US' if en else 'zh_CN',
        'og:title':title, 'og:description':desc, 'og:image':image,
        'og:image:type':'image/png', 'og:image:width':'1200', 'og:image:height':'630', 'og:image:alt':alt,
        'twitter:card':'summary_large_image', 'twitter:title':title, 'twitter:description':desc,
        'twitter:image':image, 'twitter:image:alt':alt,
    }
    for name in sorted(old.keys()-values.keys()):
        assert name in ('og:locale:alternate','twitter:image-width','twitter:image-height')
        values[name] = old[name]
    block = []
    for key,value in values.items():
        attr = 'property' if key.startswith('og:') else 'name'
        block.append(f'<meta {attr}="{key}" content="{escape(value,quote=True)}">\n')
    at = META.search(head).start()
    return head[:at] + ''.join(block) + META.sub('',head[at:]) + sep + rest

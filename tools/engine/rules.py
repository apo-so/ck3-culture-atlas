"""Apply reviewed gate explanations only to the exact source expression."""

from collections import Counter, defaultdict

from api_common import (
    N,
    constants,
    dump,
    encode,
    labels_for,
    load,
    locget,
    normalize,
    parsef,
    project,
    stage,
    tables,
)
from supply import attach, collect, gather_parameters, village

terr = dict(
    forest="森林",
    taiga="针叶林",
    coast="沿海",
    hills="丘陵",
    desert="沙漠",
    desert_mountains="沙漠山地",
    drylands="旱地",
    farmlands="农田",
    floodplains="洪泛平原",
    jungle="丛林",
    mountains="山地",
    oasis="绿洲",
    terraced_hills="梯田丘陵",
    wetlands="湿地",
    plains="平原",
    steppe="草原",
)
hunt = dict(
    forest=["forest", "taiga"],
    desert=["desert", "oasis"],
    steppe=["steppe"],
    mountains=["mountains", "desert_mountains"],
    hills=["hills"],
    drylands=["drylands", "desert"],
    jungle=["jungle"],
    wetlands=["wetlands", "floodplains"],
)


def terrains(keys):
    return "、".join(terr[k] for k in keys)


troop = dict(
    archers="弓手",
    archer_cavalry="弓骑兵",
    heavy_cavalry="重骑兵",
    light_cavalry="轻骑兵",
    heavy_infantry="重步兵",
    pikemen="长枪兵",
    skirmishers="散兵",
)
attrs = dict(toughness="坚韧", damage="伤害", screen="掩护", pursuit="追击")
banners = {
    "你没有部落制或氏族制政体": "选取角色须为部落制或氏族制。",
    "你没有至少10位在世的至亲": "选取角色至少有 10 位在世的至亲。",
    "你没有至少2位与你同文化，异信仰的封臣": "至少有 2 位封臣与你同文化、不同信仰。",
    "你没有600弓骑兵": "弓骑兵最大兵额至少 600。",
    "该文化位于平原地形、草原地形或大草原区域的伯爵领数量少于40%": "至少 40% 的本文化伯爵领含平原或草原省份，或位于大草原地区。",
    "该文化位于河中、呼罗珊或塔里木盆地的伯爵领数量少于20%": "至少 20% 的本文化伯爵领位于河中、呼罗珊或塔里木盆地。",
    "该文化与3种其他文化间的文化接受度低于30%": "与至少 3 种其他文化的文化接受度分别达到 30%。",
    "该文化中拥有神殿的伯爵领比例低于20%": "至少 20% 的本文化伯爵领拥有神殿地产。",
    "你的信仰不允许圣战": "选取角色的信仰允许发动圣战。",
    "你的信仰未禁止酒精饮料类": "选取角色的礼仪没有严格禁酒。",
    "该文化没有任何拥有大学的伯爵领": "至少一个本文化伯爵领拥有大学。",
    "该文化不存在于丝绸之路沿线": "至少一个本文化伯爵领有省份位于丝绸之路沿线。",
    "该文化不存在于印度、东非或中东的任意沿海伯爵领": "本文化至少有一个沿海伯爵领位于印度、东非或中东。",
    "该文化在中东、波斯或北非不存在": "至少一个本文化伯爵领有省份位于骆驼革新地区（中东、波斯或北非）。",
    "该文化有好战的民族精神": "本文化不能采用好战的民族精神。",
    "该文化有平等的民族精神": "本文化不能采用平等的民族精神。",
}


def basic_rules(d, r, k, v):
    gl = r["gates"].get(k, [])
    new = []
    written = False
    if k.startswith("martial_custom_"):
        if k == "martial_custom_equal":
            new = [
                [
                    "选取",
                    "性别平等规则为默认时，领地法须为仅女性、女性优先或平等。完全平等时，限男性优先、平等或女性优先。反转时，须为仅男性、男性优先或平等。",
                ]
            ]
        else:
            new = [[x["stage"], x["summary"]] for x in gl]
    else:
        done = set()
        for st, s in v["rules"]:
            if "另有动态要求" in s:
                st = {"研究范围": "进入研究候选", "研究进度": "开始研究传播"}.get(st, st)
                assert gl, k
                for x in gl:
                    if x["stage"] == st and x["id"] not in done:
                        new.append([st, x["summary"]])
                        done.add(x["id"])
                continue
            s = s.removeprefix("游戏提示 · ")
            if st == "选取" and k in r["terrain"] and ("没有任何" in s or "不存在" in s):
                tg = r["terrain"][k]["where"]
                assert not written, k
                s = (
                    "本文化至少有一个沿海伯爵领。"
                    if tg == ["coast"]
                    else "至少一个本文化伯爵领含有"
                    + terrains(tg)
                    + ("中的任一种地形。" if len(tg) > 1 else "地形。")
                )
                written = True
            else:
                s = banners.get(s, s)
            if [st, s] not in new:
                new.append([st, s])
        for x in gl:
            if x["id"] not in done:
                new.append([x["stage"], x["summary"]])
        if k in r["terrain"]:
            assert written, (k, new)
    if v.get("reg"):
        n = v["reg"]
        v["area"] = [
            r["base"]["INNOVATION_REGIONAL_PERCENTAGE"] * 100,
            r["base"]["INNOVATION_CULTURE_PERCENTAGE_IN_REGION"] * 100,
        ]
        new.append(
            [
                "地域门槛",
                f"在{n}，本文化伯爵领占当地伯爵领至少 {v['area'][0]:g}%，或本文化全部伯爵领中至少 {v['area'][1]:g}% 位于该地区。满足任一即可。",
            ]
        )
    v["rules"] = new
    if gl:
        v["expandedGates"] = len(gl)


# 所有勾选项一律描述“发生加价的情况”。从未满足要求的游戏提示中还原触发方向。
def price_notes(k, v):
    m = {
        "hereditary_hierarchy": "你低于国王级，或伯爵级以上的封建制封臣不足 10 人",
        "wedding_ceremonies": "本文化伯爵级及以上的统治者中，至少 5 人有「通奸者」特质",
        "culture_blending": "领国内异文化伯爵领占比低于 30%",
        "isolationist": "领内有与你同文化的伯爵领，和对你文化接受度至少 40% 的异文化伯爵领相邻",
        "ruling_caste": "至少一名非配偶的内阁成员与你文化不同",
        "staunch_traditionalists": "领国内存在与你文化不同的伯爵领",
        "fp3_fierce_independence": "领国内存在与你文化不同的伯爵领",
        "african_tolerance": "与本文化接受度达到 50% 的文化不足 5 种",
        "the_witenagemot": "有内阁成员对你的好感低于 0",
        "things": "领内没有民众好感为负的伯爵领",
        "fp3_jirga": "领内没有民众好感为负的伯爵领",
        "faith_bound": "另有同信仰的本文化伯爵级以上统治者，且本文化同级统治者中与你同信仰的比例低于 90%",
        "language_scholars": "你会说的语言不足 3 种，或虔诚等级低于「忠实仆人」",
    }
    t = k.removeprefix("tradition_")
    for row in v["cost"]:
        if row[0] == "special":
            assert t in ("female_only_inheritance", "male_only_inheritance")
            row[2] = (
                "性别平等规则没有反转" if t.startswith("female") else "性别平等规则反转"
            ) + "，且民族精神不是平等"
        if row[0] != "add" or row[1] <= 0:
            continue
        if t in m:
            row[2] = m[t]
        elif t in ("fervent_temple_builders", "religious_patronage", "by_the_sword"):
            row[2] = "本文化伯爵级及以上的统治者中，与你同信仰且有「狂热」特质的不足 5 人"
        elif row[2] == "当前信仰":
            assert t in ("monogamous", "polygamous", "concubines", "tgp_court_machinations")
            row[2] = (
                "你的礼仪未采用单配偶制"
                if t == "monogamous"
                else "你的礼仪既未采用多配偶制，也未采用侧室制"
            )
        elif t == "tgp_court_machinations" and row[2].startswith("文化领袖"):
            row[2] = "启用「皇家宫廷」，且你没有宫廷或宫廷显赫等级低于 8"


def links(d, r, k, v):
    if k in r["costs"]:
        price_notes(k, v)
        cost = v["cost"]
        keys = r["costs"][k]
        assert len(keys) == len(cost)
        v["explore"] = [
            q
            in (
                "tradition_base_cost",
                "tradition_double_base_cost",
                "tradition_unfulfilled_criteria_penalty",
                "tradition_incompatible_ethos_penalty",
                "tradition_trait_discount",
                "tradition_heritage_discount",
            )
            for q in keys
        ]
        if k == "tradition_scholar_officials":
            assert keys[-2:] == ["0.75", "0.5"]
            cost[-2][2] = "选取角色有「博学者」特质"
            cost[-1][2] = "选取角色有「至圣贤人」特质"
    if k in ("head_determination_domain", "head_determination_herd"):
        a = "定居统治者按整个领国内控制的同文化伯爵领数量比较，数量最多者成为文化领袖。封臣控制的同文化伯爵领也计入。"
        b = "游牧统治者按牧群规模比较，牧群最大者成为文化领袖。头衔等级不决定结果。"
        v["head"] = [a, b] if k.endswith("domain") else [b, a]
        v["head"].append("同文化同时有定居与游牧统治者时，按双方的军事实力决定由哪一方领导。")
    for p in v["params"]:
        if p in r["perks"]:
            unit = troop[p.removeprefix("perk_tactician_")]
            values = [[attrs[q.split("_")[-2]], normalize(z)] for q, z in r["perks"][p]["effect"]]
            v.setdefault("tactics", []).append([p, unit, values])
        if p.endswith("_hunt_success_chance"):
            v["hunt"] = terrains(hunt[p.removesuffix("_hunt_success_chance")])
        if p in (
            "resistant_to_winter_privation",
            "resistant_to_mountain_privation",
            "resistant_to_desert_privation",
        ):
            v["camp"] = p.split("_")[2]
        if p == "hills_villages_defender_bonuses":
            assert "hills_villages_building_slot" in v["params"]
            v["village"] = d["village"]
    if k == "innovation_composite_crossbow":
        for i, n in enumerate(v["notes"]):
            for u, t in r["units"].items():
                n = n.replace("对应兵士 · 属性 " + u + "、", t + " · ")
            v["notes"][i] = n
    v["notes"] = [
        n.replace("华饰主殿拥有", "曼荼罗寺庙群拥有")
        .replace("村庄区区划", "村庄区")
        .replace("在台地园区划中的村庄区线建筑", "在台地园区划中的村庄区建筑链")
        for n in v["notes"]
    ]


def gate_text():
    spec = load(project / "data/rules/gates.json")
    facts = load(stage / "culture/issues.json")["rules"]
    keyed = {(e["item"], e["block"], e["condition"], encode(e["expression"])): e for e in spec}
    result = defaultdict(list)
    missing = []
    for k, st, key, value in facts:
        link = keyed.get((k, st, key, encode(value)))
        if not link:
            missing.append(dict(item=k, block=st, condition=key, expression=value))
            continue
        result[k].append(link)
    if missing:
        dump(stage / "new-gates.json", missing)
        raise ValueError("New gate expression. Review new-gates.json and data/rules/gates.json.")
    if len(facts) != len(spec):
        raise ValueError("The number of gate expressions changed. Review gates.json.")
    for group in result.values():
        group.sort(key=lambda row: row["id"])
    return result


def rebuild():
    c = load(stage / "culture/data.json")
    db = {k: tables("common/culture/" + q) for k, q in [("T", "traditions"), ("I", "innovations")]}
    base = constants()
    fxm = labels_for(c["M"])
    info = {}
    costs = {}
    terrain = {}
    scope = {}
    for k, v in db["T"].items():
        item = c["T"][k]
        r = []
        for prop, vv, l, _ in v.node("can_pick"):
            if not isinstance(vv, N) or prop not in ("custom_description", "custom_tooltip"):
                continue
            if "没有任何伯爵领" not in str(item["rules"]):
                continue
            if not vv.node("any_culture_county"):
                continue
            x = vv.node("any_culture_county")
            lab = vv.first("text")
            if not lab.startswith(("culture_in_", "culture_on_coast_")):
                continue
            assert "没有任何" in locget(lab)
            assert not any(i in ("percent", "count", "NOT", "NOR") for i, *_ in x.nested())
            t = [key for i, key, *_ in x.nested() if i == "terrain"]
            if x.first("has_coastal_province") == "yes":
                t = ["coast"]
            assert t
            terrain[k] = dict(key=lab, where=t, line=l)
        for p, z, l, op in v.node("cost"):
            if p != "prestige":
                continue
            if not isinstance(z, N):
                r.append(z)
                continue
            for name, ent, lno, opr in z:
                if name == "add":
                    r.append(ent.first("value"))
                elif name == "multiply":
                    r.append(ent)
                elif name == "if":
                    for it, b, ii, op2 in ent:
                        if it == "limit":
                            continue
                        val = (b.node("add") if it == "if" else b).first("value")
                        r.append(val)
        assert len(r) == len(item["cost"]), (k, r, item["cost"])
        costs[k] = r
    print("rawcost", Counter(sum(costs.values(), [])))
    skills = parsef("common/lifestyle_perks/00_martial_1_strategy_tree_perks.txt").node(
        "parthian_tactics_perk"
    )
    perks = {}
    for n, b, line, op in skills:
        if n == "culture_character_modifier":
            perks[b.first("parameter")] = {
                "line": line,
                "effect": [[attr, float(val) * 100] for attr, val, *_ in b if attr != "parameter"],
            }
    assert len(perks) == 7
    tname = {
        q[1]: locget(q[1])
        for x in db["I"]["innovation_composite_crossbow"].all("maa_upgrade")
        for q in x
        if q[0] == "men_at_arms"
    }
    assert all(tname.values()) and len(tname) == 2
    allnames = {}
    for m, n in fxm.items():
        if m.startswith("trade_category_"):
            allnames[c["M"][m]["n"]] = n
        c["M"][m]["n"] = n
    g = gate_text()
    r = dict(base=base, gates=g, terrain=terrain, costs=costs, perks=perks, units=tname, effects=fxm)
    definitions = gather_parameters()
    rows = collect(definitions)
    c["reading"] = dict(village=village(rows), cap=base["cultureCap"], learning=base["learningMult"])
    for group in "PTI":
        for k, v in c[group].items():
            basic_rules(c, r, k, v)
            links(c["reading"], r, k, v)
            for tr in v["traits"]:
                for e in tr["fx"]:
                    if e[0] in allnames:
                        e[0] = allnames[e[0]]
            assert "另有动态要求" not in str(v)
    for k, y in c["T"].items():
        for rr in y.get("fx", []):
            if (
                rr[1] in r["effects"]
                and rr[3]
                and any(t in rr[3] for t in ("神殿地产", "贸易", "经验获取", "好感", "敌对度"))
            ):
                rr[3] = r["effects"][rr[1]]
    attach("C", c, definitions, rows)
    c["examples"] = load(project / "data/rules/examples.json")
    return c

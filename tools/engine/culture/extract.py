import ast
import operator
import re
from collections import defaultdict

from ckparse import N, g, loc, read, save, sources
from labels import (
    effect,
    fmt,
    formats,
    manual,
    mods_info,
    number,
    numbers,
    prefixes,
    put,
    tr,
)
from readgame import C, E, I, P, T, build, hist, vloc, x

values = read(g / "common/script_values/00_culture_values.txt")
defs = read(g / "common/defines/00_defines.txt")
for rel in [
    "history/cultures/_culture.info",
    "common/culture/_cultural_traits.info",
    "gui/window_culture.gui",
    "gui/window_add_tradition.gui",
    "gui/shared/cooltip.gui",
    "common/traits/00_traits.txt",
]:
    read(g / rel)
for p in (g / "common/culture").rglob("*.info"):
    read(p)
z = read(g / "common/script_values/00_travel_values.txt")
ops = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}


def calc(node):
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        return -calc(node.operand)
    if isinstance(node, ast.Name):
        return numbers[node.id]
    if isinstance(node, ast.BinOp):
        return ops[type(node.op)](calc(node.left), calc(node.right))
    raise ValueError(node)


for k, v in re.findall(r"(?m)^@?(\w+)\s*=\s*([^\n#]*)", z):
    if "danger" in k or "reduction" in k:
        try:
            numbers[k] = calc(
                ast.parse(
                    v.strip().removeprefix("@[").removesuffix("]").removeprefix("@"), mode="eval"
                ).body
            )
        except (SyntaxError, KeyError, ValueError):
            pass
for file in (g / "common/script_values").glob("*.txt"):
    for k, v in re.findall(r"(?m)^(\w+)\s*=\s*\{\s*value\s*=\s*(-?[\d.]+)", read(file)):
        if k in (
            "tradition_base_cost",
            "tradition_incompatible_ethos_penalty",
            "tradition_unfulfilled_criteria_penalty",
            "traditionalist_discount",
            "tradition_travel_discount",
            "tradition_tournament_discount",
        ):
            numbers[k] = float(v)
numbers["tradition_double_base_cost"] = numbers["tradition_base_cost"] * 2
numbers["tradition_heritage_discount"] = -numbers["tradition_base_cost"]
numbers["tradition_trait_discount"] = -numbers["tradition_base_cost"] * 0.5
put(
    "accolades character_capital_county_monthly_prosperity_growth_add character_opinion_from_high_prowess_add character_opinion_from_low_prowess_add clan_tax_slot_add counter_efficiency court_grandeur_baseline_add culture_tradition_max_add feudal_government_tax_contribution_mult lifestyle_traveler_xp_gain_mult mercenary_count_mult merchant_government_opinion minority_different_culture_opinion owned_political_scheme_success_chance_add parochial_levy_contribution_mult parochial_tax_contribution_mult pursue_efficiency republic_government_tax_contribution_mult scheme_phase_duration_against_best_friend_add scheme_phase_duration_against_friend_add stationed_heavy_cavalry_control_value_add tax_slot_add",
    "勋号数量|首府伯爵领每月繁荣度增长|高勇武带来的好感|低勇武带来的好感|氏族税区数量|克制效率|宫廷显赫度基准值|文化传统上限|封建制封臣税收贡献|旅行者经验获取|雇佣兵数量|商人政体角色好感|异文化少数群体好感|政治计谋成功率|地方派征召兵贡献|地方派税收贡献|追击效率|共和制封臣税收贡献|针对至交的计谋阶段时长|针对朋友的计谋阶段时长|驻扎重骑兵控制力|税区数量",
)
terra = dict(
    zip(
        "desert desert_mountains drylands forest hills jungle mountains oasis plains steppe taiga wetlands floodplains".split(),
        "沙漠 沙漠山地 旱地 森林 丘陵 丛林 山地 绿洲 平原 草原 针叶林 湿地 泛滥平原".split(),
    )
)
for k, cn in terra.items():
    for suff, n in zip(
        "district_gold_cost fertility_growth_mult fertility_growth_add fertility_decline_mult provisions_use_mult supply_limit_mult barter_goods_mult".split(),
        "区划建造花费 肥沃度增长 肥沃度增长 肥沃度衰减 给养消耗 补给上限 易货商品".split(),
    ):
        manual[k + "_" + suff] = cn + n
for k, n in zip(
    "market guild entertainment urban_housing port patrician temple villages".split(),
    "市场 行会 娱乐 城市住宅 港口 贵族 神殿 村庄".split(),
):
    manual[k + "_district_district_build_speed"] = n + "区划建造时间"
unitNames = dict(
    zip(
        "archer_cavalry archers gunpowder heavy_cavalry heavy_infantry nomadic_horde pikemen skirmishers light_cavalry".split(),
        "弓骑兵 弓手 火药兵 重骑兵 重步兵 游牧部众 长枪兵 散兵 轻骑兵".split(),
    )
)
for k, n in unitNames.items():
    for suff, cn in zip(
        "pursuit_mult maintenance_mult max_size_add recruitment_cost_mult damage_mult screen_mult toughness_mult".split(),
        "追击 维护费 规模上限 招募花费 伤害 掩护 坚韧".split(),
    ):
        manual[k + "_" + suff] = n + cn
for k in ("trade_good_silk", "trade_good_spices", "trade_good_grain"):
    prefixes[k] = tr(k)
manual.update(
    {
        "character_spiritual_fulfillment_gain_mult": "灵性满足获得",
        "monthly_piety_gain_mult": "每月虔诚",
        "rite_creation_piety_cost_mult": "创立礼仪的虔诚花费",
        "monthly_control_change_when_below_baseline_mult": "低于基准时的控制力月度增长",
    }
)
manual.update(
    parochial_opinion="本乡本土封臣好感",
    parochial_levy_contribution_mult="本乡本土封臣征召兵贡献",
    parochial_tax_contribution_mult="本乡本土封臣赋税贡献",
    counter_efficiency="兵士克制效率",
    barons_and_minor_landholders_opinion="小土地主封臣好感",
    city_holding_build_gold_cost="城市建筑的建造花费",
    city_holding_holding_build_gold_cost="城市地产的建造花费",
    archers_damage_mult="弓箭手伤害",
    archers_toughness_mult="弓箭手坚韧",
    owned_legend_spread_mult="传奇传播概率",
)
sourcesT = {}
gaps = defaultdict(list)
traits_by = defaultdict(list)
for k, v in x["A"].items():
    for tag, at, parts in [("", 0, v["more"])] + [
        (t["n"], s["at"], s["more"]) for t in v["tracks"] for s in t["steps"]
    ]:
        for b in parts:
            if b["type"] != "c":
                continue
            for c in x["P"][b["p"]]:
                if c not in T and c not in P:
                    continue
                traits_by[c].append(
                    dict(
                        key=k,
                        n=v["base"] or v["n"],
                        h=tag,
                        at=int(at),
                        p=b["p"],
                        fx=[[x["M"][m]["n"], q, x["M"][m]["u"], x["M"][m]["rev"]] for m, q in b["fx"]],
                    )
                )


def originRef(v):
    return [v.path, v.line]


def clean(s):
    s = s.replace("本乡本土本乡本土", "本乡本土").replace("（依扩展规则）", "").strip()
    s = re.sub(r"([\u4e00-\u9fff]{2,7})\1(?=派封臣|封臣|特质|统治者)", r"\1", s)
    return s.strip()


def ok(s):
    return bool(s) and not re.search(r"[〈〉]|[_$]|相应数值|相应对象|#!|@[a-z]|#\w|\[\w", s)


def loc_zh(k, kind="loc"):
    s = clean(tr(k))
    if not ok(s):
        gaps[kind].append([k, s])
        return ""
    return s


def valsOf(n):
    if isinstance(n, N):
        return [[k, op, valsOf(v)] for k, v, line, op in n]
    return n


def translated(k):
    s = tr(
        k,
        k + "_name",
        "trait_" + k,
        "building_type_" + k,
        "building_" + k,
        "law_" + k,
        "culture_parameter_" + k,
    )
    return clean(s) if ok(s) else ""


def nice(k):
    if not isinstance(k, str):
        return ""
    k = k.split(":")[-1]
    if k in T or k in P or k in C or k in I or k in E:
        return vloc(k)
    return translated(k)


def label_warn(k, fallback=""):
    n = nice(k)
    if not n:
        gaps["generic"].append(k)
    return n or fallback


def effects(k, v):
    fx = []
    for name, node, line, _ in v:
        if not (name.endswith("_modifier") and isinstance(node, N)):
            continue
        for m, n, j, _ in node:
            if m in ("name", "doctrine", "is_good"):
                continue
            f = formats.get(m, N())
            try:
                rule = effect(m, n)
            except Exception:
                gaps["mod"].append([k, m, n])
                continue
            if m in (
                "scheme_phase_duration_against_best_friend_add",
                "scheme_phase_duration_against_friend_add",
            ):
                mods_info[m]["u"] = " 天"
            fx.append(
                [name, *rule, translated(node.first("doctrine")) if node.first("doctrine") else ""]
            )
    return fx


def price(v):
    z = v.node("cost").first("prestige")
    out = []
    if not z:
        return []
    if isinstance(z, str):
        return [["base", number(z), "", []]]
    for n, b, l, _ in z:
        if n == "multiply":
            assert b == "tradition_replacement_cost_if_relevant"
            out.append(["replace", numbers["tradition_replacement_cost_factor"], "替换已有传统", []])
            continue
        if n == "add":
            out.append(["base", number(b.first("value")), "基础威望", []])
            continue
        assert n == "if"
        for j, t, *_ in b:
            if j == "limit":
                continue
            if j == "if":
                q = t.node("add")
                out.append(
                    [
                        "add",
                        number(q.first("value")),
                        loc_zh(q.first("desc"), "price") or "未满足附加要求",
                        [],
                    ]
                )
                continue
            typ = t.first("value")
            amt = number(typ)
            key = t.first("desc")
            lim = b.node("limit")
            if typ == "tradition_incompatible_ethos_penalty":
                eth = sorted(set(q.split(":")[-1] for q, y, *_ in lim.nested() if "ethos_" in q))
                if not eth:
                    eth = sorted(set(y for q, y, *_ in lim.nested() if q == "has_cultural_pillar"))
                kind = "avoid" if lim.names()[0].startswith("culture_pillar:") else "ethos"
                if any(q == "has_game_rule" for q, *_ in lim.nested()):
                    kind = "special"
                desc = "民族精神不符"
            else:
                eth = []
                kind = "mul" if j == "multiply" else "add"
                desc = loc_zh(key, "price")
                if key == "90_percent_cities_desc":
                    desc = "领内同文化且有城市的伯爵领占比不足 90%"
                if not desc:
                    desc = "未满足该传统的额外要求"
            out.append([kind, amt, desc, eth])
    return out


def cleanobjects(t):
    def resolve(m):
        k = m[2]
        if k == "shieldmaiden":
            return "盾女"
        return (
            tr(
                k + "_domicile_building",
                "building_" + k,
                "domicile_building_" + k,
                "trait_" + k,
                k,
                "building_type_" + k.removesuffix("_01"),
            )
            or m[0]
        )

    t = re.sub(r"〈(GetDomicileBuilding|GetTrait)\('([\w]+)'\)[^〉]*〉", resolve, t).replace(
        "〈GetPlayer.Custom('GetCourt')〉", "宫廷"
    )
    t = re.sub(
        r"〈GetPlayer.Custom\('GetRegionalSiegeLevel(\d)MAA'\)〉", r"解锁对应地区的第 \1 级攻城兵士", t
    )
    return t.replace("+相应数值繁荣度成长值", "额外繁荣度成长值（随角色计算）")


def partext(key):
    s = cleanobjects(clean(tr(key)))
    if ok(s):
        return s
    gaps["parameters"].append([key, s])
    return ""


triggers = {
    "culture_not_pacifistic_trigger": "文化不奉行和平主义",
    "has_fp1_dlc_trigger": "启用北境群雄",
    "has_fp2_dlc_trigger": "启用伊比利亚的命运",
    "has_fp3_dlc_trigger": "启用波斯遗产",
    "has_ep3_dlc_trigger": "启用权力之路",
    "has_tgp_dlc_trigger": "启用天下万民",
    "has_gdp_dlc_trigger": "启用丝绸与白银",
    "has_mpo_dlc_trigger": "启用草原可汗",
    "silk_road_innovation_trigger": "满足丝绸之路的革新要求",
    "has_ep1_dlc_trigger": "启用皇家宫廷",
}
exp = {
    "all_under_heaven": "天下万民",
    "silk_and_silver": "丝绸与白银",
    "khans_of_the_steppe": "草原可汗",
    "the_fate_of_iberia": "伊比利亚的命运",
    "hybridize_culture": "文化融合",
    "legacy_of_persia": "波斯遗产",
    "the_northern_lords": "北境群雄",
    "roads_to_power": "权力之路",
    "royal_court": "皇家宫廷",
}
exp.update(landless_playable="无地玩法", legends="传奇", tours_and_tournaments="巡游与比武大会")


def condition(key, a, op="="):
    if (
        key.startswith(("culture_tradition:", "culture_pillar:"))
        and isinstance(a, N)
        and a.first("is_in_list") == "traits"
    ):
        return "选有" + nice(key)
    if key == "has_dlc_feature":
        return "启用" + exp.get(a, "对应扩展")
    if key == "culture_not_warlike_trigger":
        return "文化未采取尚武路线"
    if key == "has_east_asian_heritage_pillar_trigger":
        return "具有东亚传承"
    if key == "culture_in_non_sedentary_geographical_region_trigger":
        return "文化位于指定非定居区域"
    if key.startswith("culture_has_") and key.endswith("_maa"):
        unit = key[12:-4]
        if unit in unitNames:
            return ("拥有" if a == "yes" else "无") + unitNames[unit]
    if key == "language_is_shown_trigger":
        return "取决于传奇文化、领地内语言分布与角色条件"
    if key == "heritage_is_shown_trigger":
        return "本文化或传奇文化已有该传承"
    if key == "culture_in_winter_geographical_region_trigger":
        return "文化位于有严冬的指定区域"
    if key in triggers:
        return ("" if a == "yes" or isinstance(a, N) else "不") + triggers[key]
    if key in ("custom_tooltip", "custom_description"):
        q = a.first("text") if isinstance(a, N) else a
        if isinstance(a, N) and a.node("NOT") and len(a.node("NOT")) == 1:
            b = a.node("NOT")[0]
            if (
                b[0].startswith("culture_tradition:")
                and isinstance(b[1], N)
                and b[1].first("is_in_list") == "traits"
            ):
                return "不能同时选择「" + nice(b[0]) + "」"
        if q == "cultrad_not_nomadic_government_type":
            return "游牧制不可选"
        txt = partext(q)
        if txt:
            return ("游戏提示 · " if key == "custom_tooltip" else "") + txt
    if key == "always":
        return "始终满足" if a == "yes" else "常规途径不可选"
    if key == "culture_is_or_has_ancestor_trigger":
        return "该文化是" + nice(a.first("CULTURE")) + "或其后裔"
    if key in [
        "has_cultural_pillar",
        "has_cultural_tradition",
        "has_innovation",
        "this",
        "has_culture",
        "has_heritage",
    ]:
        label = nice(a)
        if label:
            return ("拥有" if key.startswith("has_") else "属于") + label
    if key == "has_cultural_parameter":
        t = tr("culture_parameter_" + a)
        if ok(t):
            return "文化具备「" + t + "」"
    if key in (
        "NOT",
        "NOR",
        "OR",
        "AND",
        "NAND",
        "scope:character",
        "culture_head",
        "any_culture_county",
        "custom_tooltip",
        "custom_description",
    ) and isinstance(a, N):
        parts = [
            condition(n, b, op) for n, b, _, op in a if n not in ("text", "subject", "object", "tooltip")
        ]
        if parts and all(parts):
            if key == "NOT" and len(parts) == 1 and parts[0].startswith(("选有", "拥有")):
                return "未采用「" + parts[0][2:] + "」"
            prefix = {
                "NOT": "不满足",
                "NOR": "均不满足",
                "OR": "至少一项",
                "AND": "同时满足",
                "NAND": "未全部满足",
                "scope:character": "角色",
                "culture_head": "文化领袖",
                "any_culture_county": "至少一个本文化伯爵领",
            }.get(key, "")
            return prefix + "（" + "、".join(parts) + "）"
    return ""


def rules(k, v):
    out = []
    for key, n in zip(
        ["is_shown", "can_pick", "can_pick_for_hybridization", "potential", "can_progress"],
        ["显示", "选取", "融合", "研究范围", "研究进度"],
    ):
        for a, b, _, op in v.node(key):
            t = condition(a, b, op)
            if t and ok(t):
                out.append([n, t])
                continue
            gaps["rules"].append([k, key, a, valsOf(b)])
            out.append([n, "另有动态要求，见原版脚本"])
    return list(dict.fromkeys(tuple(t) for t in out))


conditions = defaultdict(list)


def extras(k, v):
    out = []
    for key in ["culture_parameter_" + q for q in v.node("parameters").names()] + v.all("custom"):
        rawtext = loc.get(key, "")
        if "HasDlcFeature" in rawtext and (
            "SelectLocalization" in rawtext or "AddLocalizationIf" in rawtext
        ):
            fields = re.findall(r"'([^']*)'", rawtext)
            if len(fields) >= 2 and fields[0] in exp:

                def branch(s):
                    return "" if s in ("", "blank_line") or not loc.get(s) else partext(s)

                yes = branch(fields[1])
                no = branch(fields[2]) if len(fields) > 2 else ""
                if yes or no:
                    conditions[k].append([fields[0], yes, no])
                continue
        s = partext(key)
        if s:
            out.append(s)
    for key, n in zip(
        ["unlock_maa", "unlock_law", "unlock_building", "unlock_casus_belli"],
        ["解锁兵士", "解锁法律", "解锁建筑", "解锁宣战理由"],
    ):
        for i in v.all(key):
            t = nice(i)
            if t:
                out.append(n + "「" + t + "」")
            else:
                gaps["unlock"].append([k, key, i])
    for up in v.all("maa_upgrade"):
        stats = {
            "damage": "伤害",
            "toughness": "坚韧",
            "screen": "掩护",
            "pursuit": "追击",
            "siege_value": "围攻进度",
        }
        unit = up.first("type")
        out.append(
            (unitNames.get(unit) or nice(unit) or "对应兵士")
            + " · "
            + "、".join(stats.get(a, "属性") + " " + fmt(b, sign=True) for a, b, *_ in up if a != "type")
        )
    return list(dict.fromkeys(out))


def entry(k, v, typ):
    d = loc_zh(k + "_desc", "desc") if k + "_desc" in loc else ""
    o = dict(
        n=vloc(k),
        d=d,
        fx=effects(k, v),
        notes=extras(k, v),
        rules=rules(k, v),
        src=originRef(v),
        traits=traits_by.get(k, []),
    )
    o["params"] = v.node("parameters").names()
    o["conditional_notes"] = conditions[k]
    if typ == "T":
        o.update(cat=v.first("category"), cost=price(v))
    if typ == "I":
        o.update(
            cat=tr(v.first("group")),
            era=v.first("culture_era"),
            skill=nice(v.first("skill")),
            reg=label_warn(v.first("region"), "特定地域") if v.first("region") else "",
        )
    if typ == "P":
        o.update(cat=v.first("type"))
    if typ == "E":
        o.update(year=int(v.first("year")), invalid=[nice(a) for a in v.all("invalid_for_government")])
    return o


dates = ["867.1.1", "1066.9.15", "1178.10.1"]


def dt(s):
    return tuple(map(int, s.split(".")))


fields = ["ethos", "heritage", "language", "martial_custom", "head_determination"]


def culture(k, v):
    p = [v.first(a) for a in fields]
    assert all(j in P for j in p)
    src = k if k in hist else v.first("heritage")
    if src not in hist:
        src = ""
    dl = [
        [q.first("requires_dlc_flag"), q.first("trait"), q.first("fallback")]
        for q in v.all("dlc_tradition")
    ]
    art = []
    for n in ["building_gfx", "unit_gfx", "coa_gfx", "clothing_gfx"]:
        art.append(
            "、".join(
                dict.fromkeys(
                    nice(j) for a in v.all(n) for j in (a.vals() if isinstance(a, N) else [a]) if nice(j)
                )
            )
        )
    return dict(
        n=vloc(k),
        p=p,
        year=v.first("created"),
        parents=v.vals("parents"),
        t=v.vals("traditions"),
        dl=dl,
        h=src,
        art=art,
        src=originRef(v),
    )


def recorded(h, d):
    learned = {}
    era = next(iter(E))
    reached = {era: ""}
    for dat, a, *_ in sorted(hist[h], key=lambda q: dt(q[0])):
        if dt(dat) > dt(d):
            continue
        for n, b, *_ in a:
            if n == "join_era":
                assert b in E
                era = b
                reached[b] = dat
            if n == "discover_innovation":
                assert b in I, b
                learned.setdefault(b, dat)
    return dict(i=learned, e=era, eras=reached)


def run():
    data = dict(
        build=build,
        dates=dates,
        C={k: culture(k, v) for k, v in C.items()},
        H={h: [recorded(h, d) for d in dates] for h in hist if h in C or h in P},
    )
    for typ, d in (("T", T), ("I", I), ("P", P), ("E", E)):
        data[typ] = {k: entry(k, v, typ) for k, v in d.items()}
    data["M"] = mods_info
    data["slots"] = int(re.search(r"\bDEFAULT_MAX_TRADITIONS\s*=\s*(\d+)", defs)[1])
    data["dl"] = exp

    for t in data["T"].values():
        for p in t["cost"]:
            assert all(y in P for y in p[3]), p
    save(
        "db_audit.json",
        {
            k: {
                "conditions": {
                    j: valsOf(v.node(j))
                    for j in (
                        "potential",
                        "is_shown",
                        "can_pick",
                        "can_progress",
                        "can_pick_for_hybridization",
                    )
                    if v.node(j)
                },
                "cost": valsOf(v.node("cost")),
            }
            for k, v in (T | P | I).items()
        },
    )
    save("data.json", data)
    save("source.json", sources)
    save("issues.json", gaps)
    print("issues", [(k, len(a), str(a[:1])[:130]) for k, a in gaps.items()])
    print("total", [(k, len(data[k])) for k in "CPTIEHM"], [len(q["i"]) for q in data["H"]["italian"]])


if __name__ == "__main__":
    run()

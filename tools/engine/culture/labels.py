import base64
import hashlib
import io
import re
from collections import Counter, defaultdict

from ckparse import N, g, loc, origin, parse, raw, read, sources

formats = {
    k: v
    for p in sorted((g / "common/modifier_definition_formats").glob("*.txt"))
    for k, v, *_ in parse(read(p), p)
    if isinstance(v, N)
}
from PIL import Image

numbers = {}
for p in (g / "common/script_values").glob("*.txt"):
    txt = read(p)
    for k, v in re.findall(r"(?m)^([\w.]+)\s*=\s*([+-]?[\d.]+)\s*(?:#.*)?$", txt):
        numbers[k] = float(v)

numbers.update({"medium_scheme_phase_duration_bonus_value": -20})


def num(a):
    try:
        return float(a)
    except:
        return numbers.get(str(a))


def fmt(v, pct=False, sign=False):
    a = num(v)
    if a is None:
        return str(v)
    return ("+" if sign and a > 0 else "") + ("%g" % (a * 100 if pct else a)) + ("%" if pct else "")


formats = {
    k: v
    for p in (g / "common/modifier_definition_formats").glob("*.txt")
    for k, v, *_ in parse(read(p), p)
    if isinstance(v, N)
}
images = {}
missing = defaultdict(Counter)


def img(key, group, tries, sz=112):
    for name in tries:
        if not name or not isinstance(name, str):
            continue
        p = g / "gfx/interface/icons" / group / (name + ".dds")
        if not p.is_file():
            continue
        q = group + "/" + name
        if q in images:
            return q
        b = p.read_bytes()
        sources[p.relative_to(g).as_posix()] = hashlib.sha256(b).hexdigest()
        a = Image.open(io.BytesIO(b))
        a.thumbnail((sz, sz), Image.Resampling.LANCZOS)
        out = io.BytesIO()
        a.save(out, "WEBP", quality=90, method=4)
        images[q] = "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode()
        return q
    missing["img"][group + " " + key] += 1
    return ""


manual = {
    "trait_track_creditor_xp_gain_mult": "债权人特质路线经验",
    "tolerance_advantage_mod": "宽容优势修正",
    "child_health": "儿童健康",
    "health": "健康",
    "enemy_hostile_scheme_success_chance_max_add": "敌方敌对计谋成功率上限",
    "enemy_hostile_scheme_success_chance_add": "敌方敌对计谋成功率",
    "monthly_legitimacy_add": "每月正统性",
    "prosperity_growth_factor": "繁荣度增长",
    "different_faith_popular_opinion_mult": "异信仰民众好感",
    "same_faith_different_rite_popular_opinion_add": "同信仰不同礼仪民众好感",
    "same_rite_popular_opinion_add": "同礼仪民众好感",
    "cultural_head_fascination_mult": "文化领袖的文化偏好进度",
    "advantage_against_coreligionists": "对抗同信仰者的优势",
    "character_spiritual_fulfillment_gain_mult": "心灵满足获取",
    "ai_war_chance": "电脑角色开战意愿",
    "ai_war_cooldown": "电脑角色战争冷却",
    "minority_different_faith_opinion": "异信仰少数群体好感",
    "minority_opinion": "少数群体好感",
    "minority_tax_contribution_mult": "少数群体税收贡献",
    "build_speed": "建筑建造时间",
    "build_gold_cost": "建筑建造花费",
    "holding_build_speed": "地产建造时间",
    "holding_build_gold_cost": "地产建造花费",
    "negate_health_penalty_add": "抵消健康惩罚",
    "negate_fertility_penalty_add": "抵消生育力惩罚",
    "negate_prowess_penalty_add": "抵消勇武惩罚",
}
prefixes = dict(
    zip(
        "desert_mountains desert hills terraced_hills jungle forest taiga mountains church_holding temple_citadel_holding clan_government feudal_government nomad_government republic_government tribal_government wanua_government diplomacy intrigue stewardship learning lifestyle_hunter lifestyle_mystic lifestyle_reveler lifestyle_scholar trait_track_artisan trait_track_caravaneer study_faith learn_language courting seduce".split(),
        "沙漠山地 沙漠 丘陵 梯田丘陵 丛林 森林 针叶林 山地 神殿 寺庙城塞 氏族制 封建制 游牧制 共和制 部落制 村社制 外交 谋略 管理 学识 猎人 神秘主义者 狂欢者 学者 工匠 商队领袖 研究信仰 学习语言 求爱 勾引".split(),
    )
)
suffix = {
    "_sell_price_mult": "售价",
    "_production_mult": "产量",
    "_xp_gain_mult": "经验获取",
    "_advantage": "优势",
    "_attrition_mult": "损耗",
    "_construction_gold_cost": "建造花费",
    "_holding_construction_gold_cost": "地产建造花费",
    "_levy_size": "征召兵规模",
    "_travel_danger": "旅行危险",
    "_min_combat_roll": "最低战斗掷骰",
    "_holding_build_speed": "地产建造时间",
    "_holding_build_gold_cost": "地产建造花费",
    "_district_build_gold_cost": "建造花费",
    "_build_gold_cost": "建筑建造花费",
    "_build_speed": "建筑建造时间",
    "_vassal_opinion": "封臣好感",
    "_opinion_same_faith": "同信仰者好感",
    "_scheme_phase_duration_add": "计谋阶段时长",
    "_lifestyle_xp_gain_mult": "生活方式经验",
    "_schemes_add": "计谋数量上限",
}


def replace_loc(s, depth=0):
    if depth > 7:
        return ""

    def take(k):
        if k in loc:
            if k in origin:
                used.add(origin[k])
            return replace_loc(raw(k), depth + 1)
        return ""

    def first(keys):
        return next((take(k) for k in keys if k in loc), "")

    def mark(x):
        a = x[1].split("|")[0].strip()
        vals = re.findall(r"'([^']*)'", a)
        for needle, name in [
            ("PamCanonizeVenerateVerb", "封圣"),
            ("PamVenerateObjectTitle", "圣人"),
            ("GetClericalRegion", "教区"),
            ("KnightCulture", "骑士"),
            ("lifestyle_traveler", "旅行者"),
            ("GetSuzerain", "宗主关系"),
            ("hajjaj", "朝觐者"),
            ("(int32)2", "敌对"),
            ("(int32)3", "邪恶"),
            ("Bishop", "主教"),
            ("PantheonTerm", "诸神"),
            ("ReligiousText", "经文"),
            ("PositiveAfterLife", "天国"),
            ("CoronationRequiresArtifact", "加冕宝物"),
        ]:
            if needle in a:
                return name
        if a.startswith("Glossary(") and vals:
            return vals[0]
        if a.startswith("Concept(") and len(vals) > 1:
            return vals[-1]
        if "ScriptValue(" in a and vals:
            k = vals[-1]
            if k == "medium_dynasty_prestige_gain":
                return "基础 75（随时代调整）"
            if k in numbers:
                return fmt(k, "%" in x[1])
            missing["script"][a] += 1
            return "相应数值"
        if a.startswith(("SelectLocalization", "AddLocalizationIf")):
            return "（依扩展规则）" + first([v for v in vals if v != "blank_line" and v in loc])
        if a == "ROOT.GetCharacter.GetHerHis":
            return "其"
        if a.startswith(("ROOT.", "FAITH.")):
            if "HighGod" in a:
                return "主神"
            if "Adherent" in a:
                return "信徒"
            if "Priest" in a:
                return "祭司"
            if "Head" in a:
                return "信仰领袖"
            if "Name" in a:
                return "该信仰"
            missing["dynamic"][a] += 1
            return "相应对象"
        if vals:
            k = vals[0]
            ans = first(
                [
                    "trait_" + k,
                    k,
                    k + "_name",
                    "building_type_" + k,
                    "activity_" + k,
                    k + "_scheme",
                    "terrain_" + k,
                    "scheme_" + k,
                ]
            )
            if ans:
                return ans
        if "_i" == a[-2:]:
            return ""
        ans = first(["game_concept_" + a.lower(), a])
        if ans:
            return ans
        missing["concept"][a] += 1
        return "〈" + a + "〉"

    def dollar(m):
        k = m[1].split("|")[0]
        if k in loc:
            return take(k)
        if k in numbers:
            return fmt(k)
        missing["dollar"][k] += 1
        return "〈" + k + "〉"

    s = re.sub(r"\$([^$\n]+)\$", dollar, s)
    s = re.sub(r"\[([^\]]+)\]", mark, s)
    s = re.sub(r"@[a-zA-Z0-9_]+!|#!|#[\w:;,.%-]+ *", "", s)
    return s.replace("\\n", "\n").replace('\\"', "“").strip()


used = set()


def tr(*keys):
    for k in keys:
        if isinstance(k, str) and k in loc:
            if k in origin:
                used.add(origin[k])
            s = replace_loc(loc[k])
            if s:
                return s
    return ""


def desc(k, v):
    return tr(v.first("desc"), k + "_desc", k + "_default_desc")


def modname(k):
    if k in manual:
        return manual[k]
    name = tr("MOD_" + k.upper())
    if name:
        return name
    for tail, label in sorted(suffix.items(), key=lambda a: -len(a[0])):
        if k.endswith(tail):
            part = k[: -len(tail)].removeprefix("monthly_").removeprefix("max_")
            h = prefixes.get(part) or tr(
                part, part + "_name", "building_type_" + part, "district_" + part
            )
            if h:
                return h + label
    missing["modifier"][k] += 1
    return "〈" + k + "〉"


def mods(z):
    out = []
    for k, v, l, _ in z:
        if k in ("name", "is_good"):
            continue
        f = formats.get(k, N())
        pct = f.first("percent") == "yes"
        val = "是" if v == "yes" else fmt(v, pct, True)
        if f.first("already_percent") == "yes":
            val += "%"
        if f.first("suffix") == "MOD_MONTHLY_POSTFIX" or k.startswith("monthly_") and not pct:
            val += "／月"
        if "_duration_add" in k:
            val += " 天"
        out.append([modname(k), val, k, f.first("color") == "bad", f.first("hidden") == "yes"])
    return out


for k, v in list(numbers.items()):
    if k.endswith("_value"):
        numbers.setdefault(k[:-6] + "_gain", v)
for k in (
    "easier_to_convert_faith_in_mountains_bonus",
    "promote_culture_easier_to_convert_culture_in_same_faith_mountains_bonus",
):
    if k + "_root_value" in numbers:
        numbers[k + "_loc_control"] = 100 * numbers[k + "_root_value"]
for k, j in [
    (
        "celestial_hierarchy_religious_relations_percentage_loc",
        "celestial_hierarchy_religious_relations_percentage_value",
    ),
    ("pam_scholasticism_adult_education_discount_loc", "pam_scholasticism_adult_education_cost_mult"),
]:
    if j in numbers:
        numbers[k] = 100 * ((1 - numbers[j]) if "scholasticism" in j else numbers[j])
numbers.update(
    {
        "taiga_high_danger_reduction": -55,
        "mountains_medium_danger_reduction": round(65 * (-2 / 3) + 1, 2),
        "desert_mountains_medium_danger_reduction": round(65 * (-2 / 3) + 1, 2),
        "harder_to_convert_faith_away_in_mountains_malus_loc_control": -75,
        "conversion_syncretic_with_religion_malus_efficancy_procentage": 0.75,
    }
)
suffix.update(
    {"_buy_price_mult": "买价", "_tax_mult": "税收", "_prosperity_growth_factor": "繁荣度增长"}
)
prefixes["trade_category_all"] = "所有商品"
loc["EFFECT_LIST_BULLET"] = ""
manual.update(
    {
        "study_faith_scheme_phase_duration_add": "研究信仰计谋阶段时长",
        "learn_language_scheme_phase_duration_add": "学习语言计谋阶段时长",
    }
)

manual.update(
    dict(
        zip(
            "enemy_hostile_scheme_success_chance_growth_add enemy_personal_scheme_success_chance_growth_add owned_personal_scheme_success_chance_add owned_hostile_scheme_success_chance_growth_add owned_personal_scheme_success_chance_growth_add epidemic_travel_danger same_heritage_county_advantage_add great_project_build_speed build_piety_cost prosperity_growth build_herd_cost negate_learning_penalty_add county_fertility_growth_add county_fertility_growth_mult build_prestige_cost taiga_max_combat_roll".split(),
            "敌方敌对计谋成功率增长|敌方私人计谋成功率增长|私人计谋成功率|敌对计谋成功率增长|私人计谋成功率增长|疫病旅行危险度|相同传承伯爵领的优势|大型工程建造时间|建造虔诚花费|繁荣度增长|建造畜群花费|抵消学识惩罚|伯爵领肥沃度增长|伯爵领肥沃度增长|建造威望花费|针叶林最大战斗掷骰".split(
                "|"
            ),
            strict=True,
        )
    )
)
for k, n in zip(
    "archers heavy_infantry light_cavalry archer_cavalry skirmishers".split(),
    "弓手 重步兵 轻骑兵 弓骑兵 散兵".split(),
):
    for tail, t in [("_damage_mult", "伤害"), ("_toughness_mult", "坚韧")]:
        manual[k + tail] = n + t


def put(keys, values):
    manual.update(zip(keys.split(), values.split("|"), strict=True))


put(
    "health child_health elderly_health negate_health_penalty_add same_opinion opposite_opinion same_opinion_if_same_faith",
    "健康|儿童健康|老年健康|抵消健康惩罚|相同特质好感|相反特质好感|同信仰且特质相同的好感",
)
put(
    "ai_amenity_spending ai_amenity_target_baseline ai_boldness ai_compassion ai_energy ai_greed ai_honor ai_rationality ai_sociability ai_vengefulness ai_zeal ai_war_chance ai_war_cooldown",
    "宫廷舒适度开支倾向|宫廷舒适度目标|勇敢|怜悯|精力|贪婪|荣誉|理性|社交|报复|狂热|发动战争意愿|战争冷却",
)
put(
    "barons_and_minor_landholders_opinion belligerent_opinion character_max_piety_level_add character_spiritual_fulfillment_loss_mult counter_resistance courtly_opinion district_build_gold_cost district_build_speed domicile_build_speed enemy_personal_scheme_success_chance_add feudal_government_opinion glory_hound_opinion glory_hound_same_culture_opinion glory_hound_same_faith_opinion governor_xp_gain_mult greek_opinion norman_opinion owned_hostile_scheme_success_chance_add owned_hostile_scheme_success_chance_max_add owned_personal_scheme_success_chance_max_add parochial_opinion parochial_same_culture_opinion parochial_same_faith_opinion tourney_participant_xp_gain_mult tribal_government_opinion wetlands_supply_limit_mult zealot_opinion",
    "男爵及小领主好感|好战派好感|最高奉献等级|灵性满足损失|克制抗性|宫廷派好感|区划建造花费|区划建造时间|住所建造时间|敌方私人计谋成功率|封建制角色好感|追名逐利者好感|同文化追名逐利者好感|同信仰追名逐利者好感|总督经验获取|希腊人好感|诺曼人好感|敌对计谋成功率|敌对计谋成功率上限|私人计谋成功率上限|地方派好感|同文化地方派好感|同信仰地方派好感|比武大会参赛者经验获取|部落制角色好感|湿地补给上限|狂热派好感",
)
for k, name in zip(
    "archer_cavalry elephant_cavalry heavy_cavalry camel_cavalry light_cavalry".split(),
    "弓骑兵 象骑兵 重骑兵 骆驼骑兵 轻骑兵".split(),
):
    for tail, n in zip(
        "maintenance_mult max_size_add siege_value_add toughness_add toughness_mult damage_mult screen_mult screen_add pursuit_add recruitment_cost_mult".split(),
        "维护费 兵团规模上限 围攻进度 坚韧 坚韧 伤害 掩护 掩护 追击 招募花费".split(),
    ):
        manual[k + "_" + tail] = name + n
for k, n in zip(
    "buddhism confucianism hinduism islam jainism zoroastrianism".split(),
    "佛教 儒教 印度教 伊斯兰教 耆那教 祆教".split(),
):
    manual[k + "_religion_opinion"] = n + "信徒好感"
for k, n in zip(
    "desert desert_mountains drylands forest hills jungle mountains".split(),
    "沙漠 沙漠山地 旱地 森林 丘陵 丛林 山地".split(),
):
    manual[k + "_max_combat_roll"] = n + "最大战斗掷骰"
    manual[k + "_cancel_negative_supply"] = n + "中免除负补给"
manual.update(
    character_spiritual_fulfillment_gain_mult="灵性满足获得",
    character_travel_speed_mult="旅行速度",
    character_travel_safety_mult="旅行安全性",
    diplomacy="外交",
    martial="军事",
    learning="学识",
    intrigue="谋略",
    stewardship="管理",
    prowess="勇武",
    diplomacy_per_prestige_level="每级威望的外交",
    prowess_per_prestige_level="每级威望的勇武",
    stress_loss_per_prestige_level="每级威望的压力损失",
)
plain = {
    "health",
    "elderly_health",
    "child_health",
    "negate_health_penalty_add",
    "same_opinion",
    "opposite_opinion",
    "same_opinion_if_same_faith",
}
modkeys = set(formats) | plain


def number(x):
    if x == "yes":
        return 1
    a = num(x)
    assert a is not None, x
    return round(a, 7)


mods_info = {}


def effect(key, x):
    f = formats.get(key, N())
    v = number(x)
    if f.first("percent") == "yes":
        v = round(v * 100, 6)
    unit = "%" if f.first("percent") == "yes" or f.first("already_percent") == "yes" else ""
    if f.first("suffix") == "MOD_MONTHLY_POSTFIX" or key.startswith("monthly_") and not unit:
        unit += "／月"
    if "_duration_add" in key:
        unit += " 天"
    n = modname(key)
    assert n and "〈" not in n and "_" not in n, (key, n)
    mods_info[key] = dict(
        n=n,
        u=unit,
        rev=f.first("color") == "bad",
        ai=key.startswith("ai_"),
        hidden=f.first("hidden") == "yes",
        yes=x == "yes",
    )
    return [key, v]

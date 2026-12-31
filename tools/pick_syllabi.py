"""Chooses one current syllabus per phase and subject from the list that fetch made. Writes tools/syllabi.json."""
import json, re, sys, os
cands, pdfs = sys.argv[1], sys.argv[2]
P = 'https://www.nied.edu.na/assets/documents/02Syllabuses/'
name = lambda r: re.sub(r'[^A-Za-z0-9._-]+', '_', r)
PREFER = ['SPEnglishL1SyllabusDecember2025', 'SPEnglishL2syllabusDecember2025', 'SPGermanL1SyllabusDecember2025', 'SPLifeSkillsDecember2025', 'SPMathematicssyllabusDecember2025', 'SPSocialStudiessyllabus2024Final', 'NSSCO_Agricultural_Science_syllabus', 'NSSCO_ENGLISH_SECOND', 'NSSCOARTANDDESIGN', 'German_Foreign_Language_(English)', 'SPAfrikaans', 'JS_AfrikaansL1SyllabusDecember2025', 'NSSCO_Khoekhoegowab_FL.pdf']
SKIP = re.compile(r'_Mar\.2015|/ElementaryAgriculture/|SP_GermanL1syllabus2024')
WORDS = {'InformationandComunication': 'Information and Communication', 'InformationandCommunication': 'Information and Communication', 'InformationAndCommunication': 'Information and Communication', 'IC': 'Information and Communication', 'Lifeskills': 'Life Skills', 'LifeSkills': 'Life Skills', 'DesignandTechnology': 'Design and Technology', 'NaturalScienceandHealthEducation': 'Natural Science and Health Education', 'ReligiousandMoralEducation': 'Religious and Moral Education', 'ArtsinCulture': 'Arts', 'ArtandDesign': 'Art and Design', 'FashionandFabrics': 'Fashion and Fabrics', 'FashionFabrics': 'Fashion and Fabrics', 'MetalworkAndWelding': 'Metalwork and Welding', 'Motormechanics': 'Motor Mechanics', 'OfficeAdministrationandKeyboard': 'Office Practice', 'Portuguese': 'Portuguese Foreign Language', 'PhysicalScience': 'Physical Science'}
split = lambda s: WORDS.get(s) or re.sub(r'(?<=[a-z])(?=[A-Z])', ' ', s)
out = []
for key, vs in json.load(open(cands)):
    vs = [v for v in vs if os.path.exists(os.path.join(pdfs, name(v[1]))) and not SKIP.search(v[1])]
    if not vs: continue
    v = next((v for v in vs if any(p in v[1] for p in PREFER)), vs[-1]); r = v[1]; f = r.split('/')[-1]; ph = key[0]
    if ph == '01': sub, grades, phase = 'Pre-Primary (all learning areas)', ['0'], 'Pre-Primary'
    elif ph == '02':
        phase, grades = 'Junior Primary', ['1', '2', '3']; lang = re.sub(r'^\d+', '', r.split('/')[2])
        sub = ('Afrikaans Second Language' if 'SecondLanguage' in f else lang + ' First Language') if lang != 'English' else next(n for k, n in [('Arts', 'Arts'), ('EnglishL1', 'English First Language'), ('EnglishL2', 'English Second Language'), ('Environmental', 'Environmental Studies'), ('Mathematics', 'Mathematics'), ('Physical', 'Physical Education'), ('Religious', 'Religious and Moral Education')] if k in f)
    elif ph == '06':
        phase = 'Inclusive Education'; t = re.sub(r'IE_|Hea-|Int-|Syllabuses?_|_?Apr2015|\.pdf', '', f); m = re.search(r'Grades_?(\d+)_(\d+)', f)
        grades = [str(g) for g in range(int(m[1]), int(m[2]) + 1)] if m else ['1', '2', '3'] if 'Hea-JP' in f else ['4', '5', '6', '7'] if 'Hea-SP' in f else []
        group = 'Basic Pre-vocational' if 'BasicPrevoc' in r else 'Hearing impaired' if 'Hearing' in r else 'Intellectually impaired'
        sub = split(re.sub(r'^(JP|SP|Be|Ju)_|_?Grades.*', '', t).replace('_', ' ')).replace('Officepractice', 'Office Practice ').replace('Workorientation', 'Work Orientation').replace('CommunicationDeaf', 'Communication (Deaf)').replace('Namibian Sign', 'Namibian Sign Language').strip() + f' ({group})'
        if '-Be_' in f: sub = sub.replace(')', ', beginners)')
        if '-Ju_' in f: sub = sub.replace(')', ', junior)')
    else:
        phase = {'03': 'Senior Primary', '04': 'Junior Secondary', '05': 'NSSCAS' if key[-1] == 'AS' else 'NSSCO'}[ph]
        grades = {'Senior Primary': list('4567'), 'Junior Secondary': ['8', '9'], 'NSSCO': ['10', '11'], 'NSSCAS': ['12']}[phase]; sub = split(r.split('/')[-2])
        if ph == '03' and sub in ('Agriculture', 'Home Ecology', 'Design and Technology'): grades = list('567'); sub = 'Elementary Agriculture' if sub == 'Agriculture' else sub
        if ph == '04' and 'Technical' in f: sub = re.sub(r'JS_|_?[Ss]yllabus.*', '', f).replace('_', ' ')
        if ph == '05' and 'Physics' in f: sub = 'Physics'
        if phase in ('Junior Secondary',) and sub == 'Agriculture': sub = 'Agricultural Science'
        if ph == '05' and sub == 'Agriculture': sub = 'Agricultural Science'
        if phase == 'NSSCAS' and 'Computer' in sub: sub = 'Computer Science'
    sid = re.sub(r'[^a-z0-9]+', '-', f'{phase} {sub}'.lower()).strip('-') + (f'-{grades[0]}' if ph == '06' and grades else '')
    y = re.findall(r'20[012]\d', f)
    out.append(dict(id=sid, subject=sub, phase=phase, grades=grades, year=max(y) if y else '', url=v[2], file=name(r)))
ids = [o['id'] for o in out]; assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]
json.dump(out, open('tools/syllabi.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False); print(len(out))

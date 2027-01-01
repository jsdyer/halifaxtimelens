import csv
import json
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
from build import ROOT, build
from streets import CSV, GEO, ROUTE, SCANS, PREFIX


class StreetPhotoTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        shutil.copytree(ROOT/'web', self.root/'web')
        shutil.copyfile(ROOT/'tool.json', self.root/'tool.json')

    def test_inventory_preserves_grouped_remainders_and_coordinates(self):
        build(self.root)
        dist = self.root/'dist'
        with (dist/'data'/CSV).open(encoding='utf-8-sig', newline='') as handle:
            rows = list(csv.DictReader(handle))
        scans = {r['Item retrieval code']:r for r in rows if r['Row type']=='photograph'}
        gaps = [r for r in rows if r['Row type']=='file remainder']
        self.assertEqual((len(rows), len(scans), len(gaps)), (58,52,6))
        for r in gaps:
            for key in ('Latitude','Longitude','Item retrieval code','Search radius (m)','Photo page','Confidence'):
                self.assertEqual(r[key],'')
        for f in json.loads((dist/'viewpoints.json').read_text())['cogswell']['works']:
            group = [r for r in rows if r['File retrieval code']==f['ref']]
            self.assertEqual(sum(int(r['Photographs represented']) for r in group), f['count'])
            self.assertEqual(sum(r['Row type']=='photograph' for r in group),SCANS[f['ref'][-4:]])
        self.assertEqual(sum(r['Confidence']=='tentative' for r in scans.values()),16)
        self.assertEqual(scans[PREFIX+'1294.8']['Confidence'],'tentative')
        self.assertNotEqual(scans[PREFIX+'1294.8']['Latitude'], scans[PREFIX+'1299.11']['Latitude'])
        fill = [r for r in scans.values() if 'Proctor' in r['Subject location']]
        lanes = [r for r in scans.values() if 'Conn & Martel' in r['Subject location']]
        self.assertEqual((len(fill),len(lanes)),(6,4))
        for group, radius, clue, source in [(fill, '50', 'demolition bid', '1967-06-29'),
                                             (lanes, '35', 'candlepin', 'sportshall.ca')]:
            for row in group:
                self.assertEqual(row['Location status'], 'candidate for review')
                self.assertEqual(row['Search radius (m)'], radius)
                self.assertIn(clue, row['Evidence and limits (Time Lens)'])
                self.assertIn(source, row['Additional references'])
        self.assertNotIn('candlepin', scans[PREFIX+'1291.2']['Evidence and limits (Time Lens)'])
        self.assertEqual(scans[PREFIX+'1294.12']['Confidence'],'high')
        features = json.loads((dist/'data'/GEO).read_text())['features']
        self.assertEqual({f['id'] for f in features},set(scans))
        page = (dist/ROUTE/'index.html').read_text()
        self.assertEqual(page.count('<img '),52)
        for f in features:
            row = scans[f['id']]
            self.assertEqual(f['geometry']['coordinates'],[float(row['Longitude']),float(row['Latitude'])])
            self.assertEqual(f['properties']['Evidence and limits (Time Lens)'], row['Evidence and limits (Time Lens)'])
            self.assertIn('id="'+row['Photo page'].split('#')[1]+'"',page)
            self.assertIn(row['Credit'],page)
            self.assertIn('work='+f['id'].removeprefix(PREFIX)+'&',row['Map comparison'])

    def test_unrelated_companion_blocks_publication(self):
        source = self.root/'web/works.json'
        data = json.loads(source.read_text())
        data['photos']['1294.8']['companion']['code'] = '1299.11'
        source.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError, 'Invalid companion'):
            build(self.root)

    def test_changed_scan_blocks_publication(self):
        (self.root/'web/data/works/1291.2.jpg').write_bytes(b'not a photograph')
        with self.assertRaisesRegex(ValueError, 'Unreviewed scan'):
            build(self.root)

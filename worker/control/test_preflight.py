"""Simulăm inclusiv propagarea diferită între două răspunsuri OPTIONS."""
from unittest import TestCase,main
from unittest.mock import patch
from preflight import wait_ready

good=(204,{'Access-Control-Allow-Origin':'https://localhost','Access-Control-Allow-Methods':'POST, OPTIONS',
           'Access-Control-Allow-Headers':'Content-Type, Authorization'})
denied=(403,{})
old=(410,{})

class TestCORS(TestCase):
    def run_checks(self,answers):
        with patch('preflight.time.sleep'),patch('preflight.probe',side_effect=answers) as mock:
            wait_ready()
            self.assertEqual(mock.call_count,len(answers))

    def test_wait_for_both(self):
        self.run_checks([old,good,old,good,denied,TimeoutError(),good,denied,good,denied])

    def test_expired(self):
        with self.assertRaises(SystemExit):
            self.run_checks([old]*12)

    def test_fail_closed(self):
        for bad in [(204,{}),(403,{'Access-Control-Allow-Origin':'*'}),(410,{'Access-Control-Allow-Origin':'null'}),(500,{})]:
            with self.subTest(bad=bad), self.assertRaises(SystemExit):
                self.run_checks([good,bad])
        with self.assertRaises(SystemExit):
            self.run_checks([(204,{})])

if __name__=='__main__':
    main()

#!/usr/bin/env python3
"""Offline fixtures for check_merged_not_live.check()."""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from check_merged_not_live import check

A, B = 'a' * 40, 'b' * 40
base = {'apps': [{'page': '/familytree/', 'repo': 'unclehowell/cedwyn-familytree',
                  'commit': A, 'version': '0.7.0'}],
        'unstamped': [], 'overlay': {'router_version': '1.3.47'}}

ahead, unv = check(base, {'unclehowell/cedwyn-familytree': A})
assert not ahead and not unv, (ahead, unv)                      # all live
ahead, unv = check(base, {'unclehowell/cedwyn-familytree': B})
assert len(ahead) == 1 and ahead[0]['live_version'] == '0.7.0'  # merged-not-live
ahead, unv = check(base, {})
assert not ahead and len(unv) == 1                              # HEAD unreadable
m = dict(base, unstamped=[{'page': '/dartboard/', 'repo': 'unclehowell/cedwyn-dartboard',
                           'reason': 'dedicated Pages'}])
ahead, unv = check(m, {'unclehowell/cedwyn-familytree': A})
assert len(unv) == 1 and unv[0]['page'] == '/dartboard/'        # unstamped named
m = dict(base, overlay={'router_version': None})
ahead, unv = check(m, {'unclehowell/cedwyn-familytree': A})
assert len(unv) == 1 and 'overlay' in unv[0]['page']            # overlay honest
print('test_check_merged_not_live: ok')

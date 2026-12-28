import ast, re, urllib.parse
from pathlib import Path
src=Path('outils/v29-finitions-et-vikidia-telecharger.py').read_text()
tree=ast.parse(src)
fn=next(x for x in tree.body if isinstance(x,ast.FunctionDef) and x.name=='licence_libre')
env={'re':re,'urllib':urllib}
exec(compile(ast.Module(body=[fn],type_ignores=[]),'licence','exec'),env)
f=env['licence_libre']
yes=[('CC BY-SA 3.0 nl','https://creativecommons.org/licenses/by-sa/3.0/nl/deed.en'),('CC BY 3.0 br','https://creativecommons.org/licenses/by/3.0/br/deed.en'),('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),('Public domain',''),('CC0','')]
no=[('CC BY-NC 3.0','https://creativecommons.org/licenses/by-nc/3.0/'),('CC BY-SA 3.0 de','https://creativecommons.org/licenses/by-sa/3.0/fr/'),('CC BY 3.0','https://example.com/licenses/by/3.0/'),('CC BY-SA 3.0','https://creativecommons.org/licenses/by/3.0/'),('CC BY-SA 3.0',''),('CC BY-SA 3.0','https://creativecommons.org.evil.example/licenses/by-sa/3.0/')]
assert all(f(*v) for v in yes)
assert not any(f(*v) for v in no)
print('11 cas licences conformes')
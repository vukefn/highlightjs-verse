const hljs = require('highlight.js/lib/common');
const verse = require('../src/languages/verse.js');

// Verse registers last, as on a real page, so it loses every tie.
hljs.registerLanguage('verse', verse);

const OTHER_LANGUAGES = {
    'Java with access modifiers': `public class Point {
    private final int x;
    public Point(int x) { this.x = x; }
    @Override
    public String toString() { return "p" + x; }
}`,
    'C# with using lines': `using System;
using System.Linq;
public abstract class Shape {
    public abstract double Area();
    protected override void Dispose(bool all) { }
}`,
    'C++ with a base class': `#include <memory>
class Cache : public Store {
public:
    void flush() override;
    std::array<int, 3> sizes;
};`,
    'Swift with an override': `class Counter {
    var count: Int = 0
    override func viewDidLoad() { super.viewDidLoad() }
}`,
    'Kotlin with an override': `class Counter(val start: Int) {
    var count: Int = start
    override fun toString(): String = "counter"
}`,
    'Python with typed fields': `@dataclass
class Config:
    host: str = "localhost"
    port: int = 8080
    debug: bool = False`,
    'Python with only typed names': 'count: int = 0\nname: str = "x"',
    'TypeScript with typed fields': `export class Counter {
    count: number = 0;
    name: string = "a";
    increment(): void { this.count += 1; }
}`,
    'Go with struct literals': `type Pair struct {}
func main() {
    pair := struct{}{}
    any := interface{}(pair)
}`,
    'PowerShell with a comment block': `<#
.SYNOPSIS
Copies files
#>
using namespace System.IO
Get-ChildItem $Path | ForEach-Object { Copy-Item $_ }`,
    'XML with tags on one line': '<project><modules><module>core</module><module>web</module></modules></project>',
    'XML with text beside the tags': '<p>Hello there<open>x</open> foo<module>y</module></p>',
    'C++ with a specifier name as a type': 'std::vector<open> m;\nstd::unique_ptr<open> p;',
    'C++ with a call that takes a specifier name as a type': 'auto p = std::make_unique<module>(); return static_cast<module>(p);',
    'Go with a package named module': 'func main() {\n    m := module.NewManager()\n    return m\n}',
    'XML with specifier names as tags': '<config><open>true</open><closed>false</closed></config>',
    'shell with paths': 'cp /usr/local/bin/tool /opt/bar\ncat /etc/hosts | grep local'
};

const VERSE = {
    'a using line': 'using { /Fortnite.com/Devices }',
    'a using line with a local module': 'using { MyModule.Sub }',
    'an indented using block': 'using:\n    /Verse.org/Simulation\n    /Fortnite.com/Devices',
    'a using line with a dot': 'using. /Verse.org/Simulation',
    'a scoped specifier with an argument': 'X<scoped{A}>:int = 1',
    'a scoped specifier on several lines': 'Score<scoped {\n    A,\n    B}>:int = 0',
    'a class on the line after the name': 'my_device :=\n    class(creative_device):\n        Speed:float = 2.0',
    'a struct with fields on their own lines': 'p := struct{\n    X:int\n    Y:int\n}',
    'a parametric class': 'my_class(t:type) := class:\n    X:t',
    'an extension method': '(X:int).Double():int =\n    X * 2',
    'an operator name': "operator'+'<public>(A:int, B:int)<computes>:int =\n    A",
    'a private var': 'var<private> Score:int = 0',
    'a field accessor': 'var Score<getter(GetScore)><setter(SetScore)>:int = external {}',
    'an indented comment': '<#> note\n    more\nX',
    'an option result': 'Find(X:int):?int =\n    option{X}',
    'a device': `lamp_device := class(creative_device):
    @editable
    Lamp : customizable_light_device = customizable_light_device{}

    OnBegin<override>()<suspends> : void =
        Lamp.TurnOn()`,
    'a function with effects': `Half(X:int)<decides><transacts>:int =
    X > 0
    Floor(X / 2)`,
    'a function without specifiers': `Twice(X:int):int =
    X * 2`,
    'an enum': `team_color := enum{Red, Blue}`,
    'a struct': `score_entry := struct<computes>:
    Points:int = 0`,
    'an interface': `damageable := interface(positional):
    Hurt(Amount:float):void`,
    'a closed enum': 'direction := enum<closed>{Up, Down}'
};

describe('auto-detection with the common build', () => {
    test.each(Object.entries(OTHER_LANGUAGES))('does not claim %s', (name, code) => {
        expect(hljs.highlightAuto(code).language).not.toBe('verse');
    });

    test.each(Object.entries(VERSE))('finds %s', (name, code) => {
        expect(hljs.highlightAuto(code).language).toBe('verse');
    });

    // Too short to win against CSS or C++, but they must count.
    test.each([
        ['an inline struct with fields', 'point := struct{X:int = 0}'],
        ['a tuple parameter', 'First(X:tuple(int,int)):int =\n    X(0)']
    ])('counts %s', (_, code) => {
        expect(hljs.highlight(code, { language: 'verse' }).relevance).toBeGreaterThan(0);
    });

    test.each([
        'public override final class',
        'if for var set return true int string',
        '/usr/local/bin',
        'using System;',
        'a < class && b > open'
    ])('counts nothing for text that other languages share: %s', (code) => {
        expect(hljs.highlight(code, { language: 'verse' }).relevance).toBe(0);
    });
});

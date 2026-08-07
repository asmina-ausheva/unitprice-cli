# unitprice-cli

Shelf tags make value hard to see. `500g:2.49` and `1kg:4.20` are not obviously
comparable until both are divided down to the same base. This CLI does that
division, sorts the offers and prints the gap to the winner.

## Behaviour

- accepts `<size><unit>:<price>` specs, e.g. `500g:2.49`, `1kg:4.20`, `12oz:3.15`
- understands `mg`, `g`, `kg`, `oz` and `lb`; anything else is a parse error
- normalizes to price per kilogram, or per 100 g with `--unit 100g`
- ranks cheapest first and prints the delta against the best offer
- `--json` emits the same rows for piping into other tools
- exit codes: 0 ok, 1 no specs given, 2 bad spec or bad flag

## Usage

```
$ node --experimental-strip-types src/cli.ts 500g:2.49 1kg:4.20
label        size      per kg   price   delta
1kg:4.20     1.00 kg   4.20     4.20    best
500g:2.49    500 g     4.98     2.49    +0.78
```

Machine readable:

```
$ node --experimental-strip-types src/cli.ts --json 12oz:3.15 1lb:3.99
[
  {
    "label": "12oz:3.15",
    "grams": 340.194,
    "price": 3.15,
    "perUnit": 9.2594,
    "unit": "kg"
  }
]
```

## Edge cases

- zero and negative sizes or prices are rejected, not silently skipped
- ties are broken by label so output is stable between runs
- rounding happens at print time; comparisons use full precision
- `oz` and `lb` use the international avoirdupois definitions

## Caveats

Shipping, discounts and packaging waste are out of scope. It compares the number
printed on the tag and nothing else.

## Tests

```
npm test
```

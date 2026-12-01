"""Sharp Markets data pipeline.

Fetches official daily series (FRED, CoinGecko), validates them, and writes
``history.js`` / ``history.json`` for the site. Standard library only, so it
runs anywhere Python 3.10+ does, including a bare GitHub Actions runner.

    python -m pipeline              # fetch everything, validate, write files
    python -m pipeline --check-only # fetch and validate, write nothing
"""

__version__ = "1.0.0"

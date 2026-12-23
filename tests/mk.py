# Extracts the game script from ../index.html into g2.js so the headless tests can require() it.
# Issue 181 (10 nov): with BH_SEED set (run.js sets it) Math.random is a seeded generator, so a test gives the same result every run;
# without it the game's own Math.random, as before (the bots, the sandbox and a test run by hand).
# Issue 294 (20 dec): the build and its seeded head live only in lib.js; this runs it (the same as "node tests/lib.js").
import os,subprocess
here=os.path.dirname(os.path.abspath(__file__))
subprocess.run(['node',os.path.join(here,'lib.js')],check=True)

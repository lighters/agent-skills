"""List, check or copy an Agent Skill without assuming a particular host."""
import argparse
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent / "skills"


def describe(folder):
    text = (folder / "SKILL.md").read_text(encoding="utf-8")
    sections = text.split("\n---", 1)
    if not text.startswith("---\n") or len(sections) != 2:
        raise ValueError("missing SKILL.md frontmatter")
    header = sections[0]
    name = re.search(r"^name:\s*(\S+)\s*$", header, re.M)
    if not name or name[1].strip("'\"") != folder.name:
        raise ValueError("name must match the directory")
    desc = re.search(r"^description:[ \t]*(.*(?:\n[ \t]+.*)*)", header, re.M)
    if not desc or not desc[1].strip(" >|-\n'\""):
        raise ValueError("missing description")
    return " ".join(desc[1].strip(" >|-\n'\"").split())


def check(folder):
    describe(folder)
    if not (folder / "README.md").is_file():
        raise ValueError("missing README.md")
    for file in folder.rglob("*.md"):
        content = re.sub(r"\x60{3}.*?\x60{3}", "", file.read_text(encoding="utf-8"), flags=re.S)
        for ref in re.findall(r"\[[^\]\n]+\]\(([^)\n]+)\)", content):
            path = unquote(ref.split("#")[0].strip("<>"))
            if path and not re.match(r"^[a-z]+:|^//", path, re.I) and not (file.parent / path).exists():
                raise ValueError(f"{file.relative_to(folder)}: missing {path}")


def install(folder, parent):
    check(folder)
    parent = parent.expanduser().resolve()
    target = parent / folder.name
    if folder == parent or folder in parent.parents:
        raise ValueError("destination is inside the source skill")
    if target.is_symlink() or target.exists():
        raise ValueError(f"{target} already exists. Choose another directory or review it first.")
    if folder.is_symlink() or any(p.is_symlink() for p in folder.rglob("*")):
        raise ValueError("refusing to copy a skill with symbolic links")
    ignore = shutil.ignore_patterns(".DS_Store", "__pycache__", "*.pyc", ".venv", "node_modules", ".env*")
    shutil.copytree(folder, target, ignore=ignore)
    check(target)
    print(target / "SKILL.md")


def main():
    skills = {p.name:p for p in sorted(ROOT.iterdir()) if p.is_dir() and not p.name.startswith(".")}
    cli = argparse.ArgumentParser(description=__doc__)
    commands = cli.add_subparsers(dest="command", required=True)
    commands.add_parser("list", help="show skill descriptions")
    test = commands.add_parser("check", help="check names, documentation and local references")
    test.add_argument("name", nargs="?", choices=sorted(skills))
    copy = commands.add_parser("install", help="copy one new skill without overwriting")
    copy.add_argument("name", choices=sorted(skills))
    copy.add_argument("--to", type=Path, required=True, help="parent skills directory")
    args = cli.parse_args()
    if args.command == "install":
        install(skills[args.name], args.to)
        return 0
    failures = 0
    for name, folder in skills.items():
        if getattr(args, "name", None) not in (None, name):
            continue
        try:
            if args.command == "list":
                print(f"{name}\t{describe(folder)}")
            else:
                check(folder)
                print(f"OK  {name}")
        except (OSError, ValueError) as error:
            print(f"{name}: {error}", file=sys.stderr)
            failures += 1
    return int(bool(failures))


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError) as error:
        sys.exit(str(error))

"""Validate optional source-bound layouts before generating HTML."""
from math import isfinite


def valid_box(box):
    return (
        isinstance(box, list) and len(box) == 4
        and all(type(v) in (int, float) and 0 <= v <= 100 for v in box)
        and min(box[2:]) >= 1
        and box[0] + box[2] <= 100.00001 and box[1] + box[3] <= 100.00001
    )


def validate_layout(layout, count, page):
    """Every source paragraph has exactly one visible destination. No new copy."""
    def require(ok, why):
        if not ok:
            raise ValueError(f'P{page} layout: {why}')

    require(isinstance(layout, dict) and set(layout) <= {'theme', 'blocks'}, '仅支持 theme 和 blocks')
    require(layout.get('theme', 'paper') in ('paper', 'night'), 'theme 应为 paper 或 night')
    blocks = layout.get('blocks')
    require(isinstance(blocks, list) and blocks and count, '须有原文和排版块')
    ids = []
    seen = []
    for block in blocks:
        require(isinstance(block, dict), '块须为对象')
        box = block.get('box')
        require(valid_box(box), 'box 须在画面内')
        x, y, w, h = box
        for u, v, a, b in seen:
            require(min(x+w, u+a)-max(x, u) < .00001 or min(y+h, v+b)-max(y, v) < .00001,
                    '排版块重叠')
        seen.append(box)
        if 'crop' in block:
            require(set(block) == {'crop', 'box'} and valid_box(block['crop']), '原图裁切区域无效')
        else:
            require(set(block) <= {'ids', 'box', 'role', 'size'}, '不能添加或改写文案')
            require(block.get('role', 'body') in ('title', 'label', 'body', 'metric', 'note'), 'role 无效')
            size = block.get('size', 2)
            require(type(size) in (int, float) and isfinite(size) and 1 <= size <= 18, 'size 范围为 1–18')
            group = block.get('ids')
            require(isinstance(group, list) and group and all(type(j) is int for j in group), 'ids 须为段落编号数组')
            ids.extend(group)
    require(sorted(ids) == list(range(1, count+1)), '每段原文须恰好出现一次，编号从 1 开始')

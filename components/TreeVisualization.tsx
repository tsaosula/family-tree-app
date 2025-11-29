import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { FamilyMember, TreeDataNode } from '../types';

interface TreeProps {
  data: FamilyMember[];
  onSelectMember: (id: string) => void;
  rootId?: string;
  direction?: 'horizontal' | 'vertical';
}

// Convert flat list to hierarchy for D3
const buildHierarchy = (members: FamilyMember[], rootId?: string): TreeDataNode | null => {
  if (!members.length) return null;

  const currentIds = new Set(members.map(m => m.id));

  if (rootId === 'virtual_root' || !rootId) {
    const topLevelMembers = members.filter(m => {
      const hasFatherInSet =
        m.fatherId && currentIds.has(m.fatherId) && m.fatherId !== 'virtual_root';
      const hasMotherInSet =
        m.motherId && currentIds.has(m.motherId) && m.motherId !== 'virtual_root';
      return !hasFatherInSet && !hasMotherInSet && m.id !== 'virtual_root';
    });

    if (topLevelMembers.length === 0) return null;

    const buildNode = (member: FamilyMember): TreeDataNode => {
      const childrenMembers = members.filter(
        m => m.fatherId === member.id || m.motherId === member.id
      );

      return {
        name: member.name,
        memberId: member.id,
        photoUrl: member.photoUrl,
        attributes: {
          Born: member.birthDate,
          Spouse: member.spouseName,
          // Optional: surface generation if present on FamilyMember
          Generation: (member as any).generation ?? undefined,
        },
        children: childrenMembers.length > 0 ? childrenMembers.map(buildNode) : undefined,
      };
    };

    return {
      name: 'Root',
      memberId: 'virtual_root',
      attributes: {},
      children: topLevelMembers.map(buildNode),
    };
  }

  // Single-root mode
  const rootMember = members.find(m => m.id === rootId);
  if (!rootMember) return null;

  const buildNode = (member: FamilyMember): TreeDataNode => {
    const childrenMembers = members.filter(
      m => m.fatherId === member.id || m.motherId === member.id
    );

    return {
      name: member.name,
      memberId: member.id,
      photoUrl: member.photoUrl,
      attributes: {
        Born: member.birthDate,
        Spouse: member.spouseName,
        Generation: (member as any).generation ?? undefined,
      },
      children: childrenMembers.length > 0 ? childrenMembers.map(buildNode) : undefined,
    };
  };

  return buildNode(rootMember);
};

const TreeVisualization: React.FC<TreeProps> = ({
  data,
  onSelectMember,
  rootId,
  direction = 'horizontal',
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  
  // Store the last transform state to preserve zoom ratio on layout updates
  const lastTransformRef = useRef<d3.ZoomTransform | null>(null);

  // Handle Resize
  useEffect(() => {
    if (!wrapperRef.current) return;
    
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });

    resizeObserver.observe(wrapperRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!data.length || !svgRef.current || !wrapperRef.current) return;

    const effectiveRootId = rootId || 'virtual_root';
    const hierarchyData = buildHierarchy(data, effectiveRootId);
    if (!hierarchyData) return;

    const root = d3.hierarchy<TreeDataNode>(hierarchyData);

    const isVertical = direction === 'vertical';

    // Slightly tighter spacing looks more “tree-like”
    const nodeSize = 70;
    const levelSize = 180;

    const containerWidth = dimensions.width;
    const containerHeight = dimensions.height;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    svg.attr('width', containerWidth).attr('height', containerHeight);

    // --- defs: shadow + gradients ---
    const defs = svg.append('defs');

    // Soft drop shadow for nodes
    const shadow = defs
      .append('filter')
      .attr('id', 'node-shadow')
      .attr('x', '-20%')
      .attr('y', '-20%')
      .attr('width', '140%')
      .attr('height', '140%');
    shadow
      .append('feDropShadow')
      .attr('dx', 0)
      .attr('dy', 2)
      .attr('stdDeviation', 2)
      .attr('flood-color', '#000000')
      .attr('flood-opacity', 0.12);

    // Subtle link gradient (heritage-green → warm gray)
    const linkGradient = defs
      .append('linearGradient')
      .attr('id', 'link-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');
    linkGradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#7f8f6d'); // muted green
    linkGradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#c0b29b'); // warm gray

    const g = svg.append('g');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4]) // Allow slightly more zoom out
      .on('zoom', event => {
        g.attr('transform', event.transform);
        // Persist the user's zoom state
        lastTransformRef.current = event.transform;
      });

    svg.call(zoom as any);

    // Layout
    const treeLayout = d3
      .tree<TreeDataNode>()
      .nodeSize(isVertical ? [nodeSize, levelSize] : [nodeSize, levelSize])
      .separation((a, b) => (a.parent === b.parent ? 1.1 : 1.6));

    treeLayout(root);

    // ----- Links -----
    g.selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('fill', 'none')
      .attr('stroke', 'url(#link-gradient)')
      .attr('stroke-width', 1.4)
      .attr('stroke-linecap', 'round')
      .attr(
        'd',
        isVertical
          ? d3
              .linkVertical<
                d3.HierarchyPointLink<TreeDataNode>,
                d3.HierarchyPointNode<TreeDataNode>
              >()
              .x(d => d.x)
              .y(d => d.y)
          : d3
              .linkHorizontal<
                d3.HierarchyPointLink<TreeDataNode>,
                d3.HierarchyPointNode<TreeDataNode>
              >()
              .x(d => d.y)
              .y(d => d.x)
      )
      // Fade links that attach to virtual root to avoid clutter
      .attr('opacity', d => (d.source.data.memberId === 'virtual_root' ? 0 : 0.85));

    // ----- Nodes -----
    const node = g
      .selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node cursor-pointer')
      .attr('display', d => (d.data.memberId === 'virtual_root' ? 'none' : 'block'))
      .attr('transform', d =>
        isVertical ? `translate(${d.x},${d.y})` : `translate(${d.y},${d.x})`
      )
      .on('click', (event, d) => onSelectMember(d.data.memberId))
      .on('mouseenter', function () {
        d3.select(this)
          .raise()
          .select('circle.outer-ring')
          .transition()
          .duration(150)
          .attr('r', 26);
      })
      .on('mouseleave', function () {
        d3.select(this)
          .select('circle.outer-ring')
          .transition()
          .duration(150)
          .attr('r', 24);
      });

    // Outer ring (generation-based tint if available)
    node
      .append('circle')
      .attr('class', 'outer-ring')
      .attr('r', 24)
      .attr('fill', '#fbf7ee')
      .attr('stroke', d => {
        const gen = d.data.attributes?.Generation as number | undefined;
        if (!gen) return '#c5a059';
        // simple palette shift by generation
        const offset = gen % 3;
        return offset === 0 ? '#c5a059' : offset === 1 ? '#7f8f6d' : '#9a6b5c';
      })
      .attr('stroke-width', 2.5)
      .attr('filter', 'url(#node-shadow)');

    // Inner circle
    node
      .append('circle')
      .attr('r', 20)
      .attr('fill', '#ffffff');

    // Clip path for avatar
    node
      .append('clipPath')
      .attr('id', d => `clip-${d.data.memberId}`)
      .append('circle')
      .attr('r', 18);

    node
      .append('image')
      .attr(
        'xlink:href',
        d =>
          d.data.photoUrl ||
          `https://ui-avatars.com/api/?name=${d.data.name}&background=f9f5eb&color=2c4f3d&size=128&bold=true`
      )
      .attr('x', -18)
      .attr('y', -18)
      .attr('width', 36)
      .attr('height', 36)
      .attr('clip-path', d => `url(#clip-${d.data.memberId})`)
      .attr('preserveAspectRatio', 'xMidYMid slice');

    // Name (slightly offset, with subtle background halo)
    node
      .append('text')
      .attr('dy', isVertical ? 40 : 4)
      .attr(
        'dx',
        isVertical
          ? 0
          : (d: any) => (d.children && d.children.length > 0 ? -32 : 32)
      )
      .attr(
        'text-anchor',
        isVertical
          ? 'middle'
          : (d: any) => (d.children && d.children.length > 0 ? 'end' : 'start')
      )
      .text(d => d.data.name)
      .style('font-size', '13px')
      .style('font-family', '"Noto Serif TC", serif')
      .style('fill', '#2c4f3d')
      .style('font-weight', 600)
      .style('paint-order', 'stroke')
      .style('stroke', '#fbf7ee')
      .style('stroke-width', 3);

    // Spouse & born info as a softer sub-label
    node
      .append('text')
      .attr('dy', isVertical ? 56 : 20)
      .attr(
        'dx',
        isVertical
          ? 0
          : (d: any) => (d.children && d.children.length > 0 ? -32 : 32)
      )
      .attr(
        'text-anchor',
        isVertical
          ? 'middle'
          : (d: any) => (d.children && d.children.length > 0 ? 'end' : 'start')
      )
      .text(d => {
        const spouse = d.data.attributes?.Spouse;
        const born = d.data.attributes?.Born;
        if (spouse && born) return `配 ${spouse}・${born}`;
        if (spouse) return `配 ${spouse}`;
        if (born) return `${born}`;
        return '';
      })
      .style('font-size', '11px')
      .style('font-family', '"Noto Serif TC", serif')
      .style('fill', '#7b7b7b')
      .style('paint-order', 'stroke')
      .style('stroke', '#fbf7ee')
      .style('stroke-width', 3);

    // --- Center & fit into viewport ---

    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    root.each(d => {
      if (d.data.memberId === 'virtual_root') return;
      const vx = isVertical ? d.x : d.y;
      const vy = isVertical ? d.y : d.x;
      if (vx < minX) minX = vx;
      if (vx > maxX) maxX = vx;
      if (vy < minY) minY = vy;
      if (vy > maxY) maxY = vy;
    });

    if (!isFinite(minX) || !isFinite(minY)) return;

    const contentWidth = maxX - minX || 1;
    const contentHeight = maxY - minY || 1;
    const padding = 80;

    const scaleWidth = (containerWidth - padding * 2) / contentWidth;
    const scaleHeight = (containerHeight - padding * 2) / contentHeight;

    // Vertical: fit both dimensions; Horizontal: favor width
    const fitScale = isVertical ? Math.min(scaleWidth, scaleHeight) : scaleWidth;
    const constrainedFitScale = Math.min(fitScale, 3);

    // Logic to maintain Zoom Ratio
    let targetScale = constrainedFitScale;
    
    // If we have a user-set scale (from previous interaction or render), prioritize it
    // so the nodes don't suddenly change size when switching layout.
    if (lastTransformRef.current) {
         targetScale = lastTransformRef.current.k;
    }

    // Re-calculate translation to center the content at the Target Scale
    const translateX =
      (containerWidth - contentWidth * targetScale) / 2 - minX * targetScale;
    const translateY =
      (containerHeight - contentHeight * targetScale) / 2 - minY * targetScale;

    svg.call(
      zoom.transform as any,
      d3.zoomIdentity.translate(translateX, translateY).scale(targetScale)
    );
  }, [data, rootId, onSelectMember, direction, dimensions]);

  return (
    <div
      ref={wrapperRef}
      className="w-full h-full bg-heritage-cream/30 rounded-xl overflow-hidden shadow-inner border border-stone-200 cursor-move relative"
    >
      <svg ref={svgRef} className="block w-full h-full touch-none"></svg>
      <div className="absolute bottom-4 right-4 text-xs text-gray-400 pointer-events-none select-none">
        可拖曳與縮放
      </div>
    </div>
  );
};

export default TreeVisualization;
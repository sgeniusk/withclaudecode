'use client';

import React from 'react';
import { useOutlineStore } from '@/store/useOutlineStore';
import OutlinerNode from './OutlinerNode';

export default function OutlinerView() {
  const { document } = useOutlineStore();

  return (
    <div className="h-full overflow-auto p-4">
      <div className="max-w-3xl mx-auto">
        <OutlinerNode node={document.root} depth={0} isRoot />
      </div>
    </div>
  );
}

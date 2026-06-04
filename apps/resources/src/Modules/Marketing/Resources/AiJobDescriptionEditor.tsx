'use client';

import { Box, Skeleton } from '@mui/material';
import dynamic from 'next/dynamic';
import { type Dispatch, type SetStateAction, useMemo } from 'react';
import { ResourceAiToolResultBody } from '@/integrations/smooth-hiring-ui';
import 'react-quill-new/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill-new'), {
  ssr: false,
  loading: () => <Skeleton variant='rounded' height={280} animation='wave' />,
});

const TOOLBAR = [
  [{ font: [] }],
  [{ header: [1, 2, 3, 4, 5, 6, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ color: [] }, { background: [] }],
  [{ script: 'sub' }, { script: 'super' }],
  ['blockquote', 'code-block'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ indent: '-1' }, { indent: '+1' }],
  [{ direction: 'rtl' }],
  [{ align: [] }],
  ['link', 'image', 'video'],
  ['clean'],
];

type AiJobDescriptionEditorProps = {
  value: string;
  onChange: Dispatch<SetStateAction<string>>;
};

export const AiJobDescriptionEditor = ({ value, onChange }: AiJobDescriptionEditorProps) => {
  const modules = useMemo(
    () => ({
      toolbar: TOOLBAR,
      clipboard: { matchVisual: false },
    }),
    []
  );

  const handleChange = (content: string) => {
    onChange(content === '<p><br></p>' ? '' : content);
  };

  return (
    <ResourceAiToolResultBody>
      <Box
        className='resource-quill-editor'
        sx={{
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          '& .quill': { display: 'flex', flexDirection: 'column', minHeight: 200 },
          '& .ql-container': { flex: 1 },
          '& .ql-editor': { minHeight: 160, px: 2, py: 1.5 },
        }}
      >
        <ReactQuill theme='snow' value={value} onChange={handleChange} modules={modules} />
      </Box>
    </ResourceAiToolResultBody>
  );
};

export default AiJobDescriptionEditor;

'use client';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Typography } from '@mui/material';
import { ResourceCTAStack } from '@/integrations/smooth-hiring-ui';
import { SHHiringUrl } from '@/lib/resources-constants';
import {
  ResourceCtaButton,
  ResourceCtaCopy,
  ResourceCtaPaper,
  ResourceCtaRow,
  ResourceCtaTitle,
} from './ResourceCTA.styled';

type ResourceCTAProps = {
  title?: string;
  subtitle?: string;
  buttonText?: string;
};

export const ResourceCTA = ({
  title = 'Ready to hire with less busywork?',
  subtitle =
    'Explore job posting, applicant tracking and interview tools for your team.',
  buttonText = 'Explore hiring software',
}: ResourceCTAProps) => {
  const actionLabel = /\bfree\b/i.test(buttonText) ? 'Explore hiring software' : buttonText;
  return (
    <ResourceCTAStack>
      <ResourceCtaPaper variant="outlined">
        <ResourceCtaRow
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent={{ xs: 'flex-start', sm: 'space-between' }}
        >
          <ResourceCtaCopy>
            <ResourceCtaTitle variant="h3" component="h2">
              {title}
            </ResourceCtaTitle>
            <Typography variant="body1" color="text.secondary" lineHeight={1.65}>
              {subtitle}
            </Typography>
          </ResourceCtaCopy>
          <ResourceCtaButton
            component="a"
            href={SHHiringUrl}
            size="medium"
            variant="contained"
            disableElevation
            endIcon={<ArrowForwardIcon />}
          >
            {actionLabel}
          </ResourceCtaButton>
        </ResourceCtaRow>
      </ResourceCtaPaper>
    </ResourceCTAStack>
  );
};

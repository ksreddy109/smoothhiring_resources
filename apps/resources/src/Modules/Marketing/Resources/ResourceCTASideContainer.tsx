import { Box, Stack, Typography } from '@mui/material';
import { GoogleMcIcon } from 'assets/Icons';
import { IsMdScreen } from 'helpers/hooks';
import { SiGlassdoor, SiIndeed, SiMonster } from 'react-icons/si';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import { ShLogo } from '@smoothhiring/smooth-ui';
import { ShPaper } from '@smoothhiring/smooth-ui';
import { PrimaryThemeColor, PrimaryWordpressThemeColor, ShGreen } from '@smoothhiring/smooth-ui';
import { SHHiringUrl } from '@/lib/resources-constants';
import { ShGreenBtn } from '@smoothhiring/smooth-ui';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

export const ResourceCTASideContainer = () => {
  const isMdScreen = IsMdScreen();

  return (
    <>
      {!isMdScreen && (
        <ShPaper variant='outlined'>
          <Stack padding={2} overflow='hidden'>
            <Box width='200px' height='50px'>
              <ShLogo />
            </Box>
            <Typography paddingTop={2} variant='h6' gutterBottom>
              Need to Hire?
            </Typography>
            <Typography variant='body1' maxWidth='150px' paddingBottom={2}>
              Explore job posting and applicant tracking for your team.
            </Typography>
            <Stack direction='row' spacing={2} paddingTop={1} paddingBottom={6} alignItems='center'>
              <LinkedInIcon sx={{ fontSize: 20 }} />
              <GoogleMcIcon />
              <SiMonster size={20} color={PrimaryWordpressThemeColor} />
              <SiGlassdoor size={20} color={ShGreen} />
              <SiIndeed size={20} color={PrimaryThemeColor} />
            </Stack>
            <ShGreenBtn component="a" href={SHHiringUrl} variant='contained' disableElevation size='medium' startIcon={<ArrowForwardIcon />}>
              Explore hiring software
            </ShGreenBtn>
          </Stack>
        </ShPaper>
      )}
    </>
  );
};

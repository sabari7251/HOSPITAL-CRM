/**
 * Layout Components
 * Healthcare-specific visual layout implementations (Admin, Clinical, Operational, Root)
 */

import React from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography,
  Divider,
  Container,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SettingsIcon from '@mui/icons-material/Settings';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

export interface ILayoutProps {
  children?: React.ReactNode;
  title?: string;
  theme?: 'light' | 'dark';
}

const DRAWER_WIDTH = 280;

export function AdminLayout({ children, title = 'Administration', theme = 'light' }: ILayoutProps): React.ReactElement {
  const [open, setOpen] = React.useState(true);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: theme === 'dark' ? '#1e1e1e' : '#f5f5f5' }}>
      <AppBar position="fixed" sx={{ zIndex: 1300 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setOpen(!open)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <AdminPanelSettingsIcon sx={{ mr: 2 }} />
          <Typography variant="h6" noWrap>
            {title}
          </Typography>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="persistent"
        anchor="left"
        open={open}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            marginTop: '64px',
          },
        }}
      >
        <List>
          <ListItem>
            <ListItemIcon>
              <SettingsIcon />
            </ListItemIcon>
            <ListItemText primary="Settings" />
          </ListItem>
          <ListItem>
            <ListItemIcon>
              <AdminPanelSettingsIcon />
            </ListItemIcon>
            <ListItemText primary="Users" />
          </ListItem>
          <Divider />
          <ListItem>
            <ListItemText primary="System" />
          </ListItem>
        </List>
      </Drawer>

      <Box
        sx={{
          flex: 1,
          marginTop: '64px',
          marginLeft: open ? DRAWER_WIDTH : 0,
          transition: 'margin 0.3s',
          padding: 3,
        }}
      >
        <Container maxWidth="lg">{children}</Container>
      </Box>
    </Box>
  );
}

export function ClinicalLayout({
  children,
  title = 'Clinical',
  theme = 'light',
}: ILayoutProps): React.ReactElement {
  const [open, setOpen] = React.useState(true);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: theme === 'dark' ? '#1e1e1e' : '#f5f5f5' }}>
      <AppBar
        position="fixed"
        sx={{
          zIndex: 1300,
          backgroundColor: '#1976d2',
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setOpen(!open)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <MedicalServicesIcon sx={{ mr: 2 }} />
          <Typography variant="h6" noWrap>
            {title}
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Typography variant="body2">Patient Care Portal</Typography>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="persistent"
        anchor="left"
        open={open}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            marginTop: '64px',
            backgroundColor: theme === 'dark' ? '#2a2a2a' : '#fafafa',
          },
        }}
      >
        <List>
          <ListItem button>
            <ListItemText primary="OPD" />
          </ListItem>
          <ListItem button>
            <ListItemText primary="IPD" />
          </ListItem>
          <ListItem button>
            <ListItemText primary="Emergency" />
          </ListItem>
          <Divider />
          <ListItem button>
            <ListItemText primary="Appointments" />
          </ListItem>
          <ListItem button>
            <ListItemText primary="Patients" />
          </ListItem>
        </List>
      </Drawer>

      <Box
        sx={{
          flex: 1,
          marginTop: '64px',
          marginLeft: open ? DRAWER_WIDTH : 0,
          transition: 'margin 0.3s',
          padding: 3,
        }}
      >
        <Container maxWidth="xl">{children}</Container>
      </Box>
    </Box>
  );
}

export function OperationalLayout({
  children,
  title = 'Operations',
  theme = 'light',
}: ILayoutProps): React.ReactElement {
  const [open, setOpen] = React.useState(true);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: theme === 'dark' ? '#1e1e1e' : '#f5f5f5' }}>
      <AppBar position="fixed" sx={{ zIndex: 1300 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setOpen(!open)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap>
            {title}
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Typography variant="body2">Hospital Operations</Typography>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="persistent"
        anchor="left"
        open={open}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            marginTop: '64px',
          },
        }}
      >
        <List>
          <ListItem button>
            <ListItemText primary="Billing" />
          </ListItem>
          <ListItem button>
            <ListItemText primary="Pharmacy" />
          </ListItem>
          <ListItem button>
            <ListItemText primary="Lab" />
          </ListItem>
          <ListItem button>
            <ListItemText primary="Inventory" />
          </ListItem>
          <Divider />
          <ListItem button>
            <ListItemText primary="Reports" />
          </ListItem>
        </List>
      </Drawer>

      <Box
        sx={{
          flex: 1,
          marginTop: '64px',
          marginLeft: open ? DRAWER_WIDTH : 0,
          transition: 'margin 0.3s',
          padding: 3,
        }}
      >
        <Container maxWidth="lg">{children}</Container>
      </Box>
    </Box>
  );
}

export function RootLayout({ children, title = 'Application', theme = 'light' }: ILayoutProps): React.ReactElement {
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: theme === 'dark' ? '#1e1e1e' : '#fafafa' }}>
      <AppBar position="fixed">
        <Toolbar>
          <Typography variant="h6">{title}</Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ marginTop: '64px', padding: 3 }}>
        <Container maxWidth="lg">{children}</Container>
      </Box>
    </Box>
  );
}

import 'package:flutter/material.dart';
import 'login_screen.dart';

class HomeScreen extends StatefulWidget {
  final String token;
  final String email;

  const HomeScreen({super.key, required this.token, required this.email});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentNavIndex = 0;

  // ─── STUDENT PROFILE STATE ────────────────────────────────────────────────
  final String _studentName = "Alex Ndlovu";
  final String _studentNumber = "NDLALE001";
  final String _degree = "BSc Computer Science & Data Analytics";
  final int _yearOfStudy = 2;
  final String _residence = "Tugwell Hall • Room B204";
  final String _myAvatar = "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80";

  // Questionnaire criteria
  String _mySleepSchedule = "23:00 - 07:00 (Moderate)";
  String _myStudyHabit = "Quiet / Night Owl";
  double _myCleanliness = 4.5;
  String _mySocialPreference = "Ambivert (Balanced)";
  String _myNoiseTolerance = "Low during study hours";
  final List<String> _myHobbies = ["Coding", "Gym", "Gaming", "Music", "Coffee"];

  // ─── LIVE ROOMMATE STATE WITH REALISTIC STUDENT AVATARS ───────────────────
  final List<Map<String, dynamic>> _matches = [
    {
      'id': 1,
      'name': 'Sarah Mitchell',
      'studentNo': 'MTCSAR002',
      'course': 'BSc Computer Science • 2nd Year',
      'residence': 'Tugwell Hall (Same Residence)',
      'photo': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
      'score': 95,
      'breakdown': {
        'Study Habits': 98,
        'Sleep Schedule': 94,
        'Cleanliness': 95,
        'Social Preferences': 90,
        'Hobbies & Interests': 92,
      },
      'reasons': [
        'Both prefer quiet late-night study sessions',
        'Identical sleep schedules (23:00 - 07:00)',
        'Cleanliness rating matches at 4.5 / 5',
        'Shared hobby: Tech societies & Gym',
      ],
      'conflicts': <String>[],
      'tags': ['Quiet Study', 'Non-Smoker', 'No Pets', 'Gym'],
      'requestStatus': 'none',
    },
    {
      'id': 2,
      'name': 'David Khumalo',
      'studentNo': 'KHMDA005',
      'course': 'BCom Accounting • 1st Year',
      'residence': 'Leo Marquard Hall',
      'photo': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
      'score': 88,
      'breakdown': {
        'Study Habits': 85,
        'Sleep Schedule': 90,
        'Cleanliness': 80,
        'Social Preferences': 92,
        'Hobbies & Interests': 95,
      },
      'reasons': [
        'Mutual interest in fitness, sports & gaming',
        'Weekend-only visitor preference',
        'Moderate social expectations',
      ],
      'conflicts': ['Plays acoustic guitar on weekend afternoons'],
      'tags': ['Early Bird', 'Sports', 'Clean 4/5', 'Sociable'],
      'requestStatus': 'incoming',
    },
    {
      'id': 3,
      'name': 'Amina Patel',
      'studentNo': 'PTLAMI009',
      'course': 'BEng Electrical & Mechatronics • 2nd Year',
      'residence': 'Fuller Hall',
      'photo': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
      'score': 84,
      'breakdown': {
        'Study Habits': 95,
        'Sleep Schedule': 75,
        'Cleanliness': 90,
        'Social Preferences': 80,
        'Hobbies & Interests': 80,
      },
      'reasons': [
        'High focus on academic quietness & concentration',
        'Non-smoker and no overnight visitors during weekdays',
      ],
      'conflicts': ['Sleeps late past 01:00 AM on project deadlines'],
      'tags': ['Night Owl', 'Strictly Quiet', 'Clean 5/5', 'Reading'],
      'requestStatus': 'none',
    },
    {
      'id': 4,
      'name': 'Liam Van Zyl',
      'studentNo': 'VZYLI014',
      'course': 'BA Law & Politics • 1st Year',
      'residence': 'Kopano Hall',
      'photo': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
      'score': 76,
      'breakdown': {
        'Study Habits': 70,
        'Sleep Schedule': 78,
        'Cleanliness': 85,
        'Social Preferences': 90,
        'Hobbies & Interests': 75,
      },
      'reasons': [
        'High cleanliness compatibility',
        'Shared campus society membership',
      ],
      'conflicts': ['Frequent daytime study group visitors in room'],
      'tags': ['Extrovert', 'Group Study', 'Music', 'Debate'],
      'requestStatus': 'none',
    },
  ];

  // ─── TIMETABLE ────────────────────────────────────────────────────────────
  final List<Map<String, dynamic>> _classes = [
    {
      'code': 'CSC2001F',
      'name': 'Computer Science Algorithms',
      'time': '09:00 - 10:45',
      'venue': 'Leslie Social 2A',
      'lecturer': 'Prof. M. Johnson',
      'isNow': false,
      'attended': true,
    },
    {
      'code': 'INF2009F',
      'name': 'Systems Analysis & Design',
      'time': '11:15 - 12:45',
      'venue': 'Commerce Building 102',
      'lecturer': 'Dr. K. Naidoo',
      'isNow': true,
      'attended': false,
    },
    {
      'code': 'MAM2000W',
      'name': 'Applied Mathematics & Linear Algebra',
      'time': '14:00 - 15:30',
      'venue': 'Mathematics Hall B',
      'lecturer': 'Dr. S. Botha',
      'isNow': false,
      'attended': false,
    },
  ];

  // ─── ANNOUNCEMENTS & EVENTS WITH PICTURES ─────────────────────────────────
  final List<Map<String, dynamic>> _announcements = [
    {
      'id': 1,
      'tag': 'Accommodation',
      'title': 'Semester 1 Roommate Agreement Window Now Open',
      'time': '15 mins ago',
      'image': 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&auto=format&fit=crop&q=80',
      'body': 'All students in residence must confirm mutual roommate selections before March 15th to guarantee room allocations.',
      'likes': 42,
      'liked': false,
    },
    {
      'id': 2,
      'tag': 'Campus Life',
      'title': 'Annual Societies & Sports Festival on Central Plaza',
      'time': '1 day ago',
      'image': 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=600&auto=format&fit=crop&q=80',
      'body': 'Join sports clubs, coding societies, and campus initiatives on University Plaza this Thursday.',
      'likes': 88,
      'liked': true,
    },
    {
      'id': 3,
      'tag': 'Academic',
      'title': 'Chancellor Oppenheimer Library 24/7 Study Hours',
      'time': '2 days ago',
      'image': 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=600&auto=format&fit=crop&q=80',
      'body': 'Main library quiet study zones and computer terminals will remain open 24 hours during test weeks.',
      'likes': 65,
      'liked': false,
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        elevation: 0,
        backgroundColor: Colors.white,
        title: Row(
          children: [
            // University Crest Badge
            Container(
              padding: const EdgeInsets.all(7),
              decoration: BoxDecoration(
                gradient: const LinearGradient(colors: [Color(0xFF1D4ED8), Color(0xFF3B82F6)]),
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Icon(Icons.account_balance_rounded, color: Colors.white, size: 20),
            ),
            const SizedBox(width: 12),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Text(
                      'UniMate',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
                    ),
                    SizedBox(width: 6),
                    Text(
                      '• Demo University',
                      style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFF2563EB)),
                    ),
                  ],
                ),
                Text(
                  '$_studentName • $_residence',
                  style: const TextStyle(fontSize: 11, color: Color(0xFF64748B)),
                ),
              ],
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Lifestyle & Study Questionnaire',
            icon: const Icon(Icons.tune_rounded, color: Color(0xFF2563EB)),
            onPressed: () => _showSurveyModal(context),
          ),
          IconButton(
            tooltip: 'Logout',
            icon: const Icon(Icons.logout_rounded, color: Color(0xFFEF4444)),
            onPressed: () {
              Navigator.of(context).pushReplacement(
                MaterialPageRoute(builder: (context) => const LoginScreen()),
              );
            },
          ),
          const SizedBox(width: 6),
        ],
      ),
      body: IndexedStack(
        index: _currentNavIndex,
        children: [
          _buildLiveHomeTab(),
          _buildLiveRoommatesTab(),
          _buildLiveTimetableTab(),
          _buildLiveCampusTab(),
          _buildLiveProfileTab(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentNavIndex,
        onDestinationSelected: (index) => setState(() => _currentNavIndex = index),
        backgroundColor: Colors.white,
        elevation: 6,
        indicatorColor: const Color(0xFFDBEAFE),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home_rounded, color: Color(0xFF2563EB)),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.group_outlined),
            selectedIcon: Icon(Icons.group_rounded, color: Color(0xFF2563EB)),
            label: 'Roommates',
          ),
          NavigationDestination(
            icon: Icon(Icons.calendar_today_outlined),
            selectedIcon: Icon(Icons.calendar_today_rounded, color: Color(0xFF2563EB)),
            label: 'Timetable',
          ),
          NavigationDestination(
            icon: Icon(Icons.campaign_outlined),
            selectedIcon: Icon(Icons.campaign_rounded, color: Color(0xFF2563EB)),
            label: 'Campus',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline),
            selectedIcon: Icon(Icons.person_rounded, color: Color(0xFF2563EB)),
            label: 'Profile',
          ),
        ],
      ),
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. HOME TAB WITH CAMPUS PHOTO BANNER
  // ═══════════════════════════════════════════════════════════════════════════
  Widget _buildLiveHomeTab() {
    final incomingRequests = _matches.where((m) => m['requestStatus'] == 'incoming').toList();

    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        // Incoming Match Alert Banner
        if (incomingRequests.isNotEmpty)
          Container(
            margin: const EdgeInsets.only(bottom: 16),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFFFEF3C7),
              border: Border.all(color: const Color(0xFFF59E0B)),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Row(
              children: [
                const Icon(Icons.mark_email_unread_rounded, color: Color(0xFFD97706), size: 28),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Roommate Request Received!',
                        style: TextStyle(fontWeight: FontWeight.bold, color: Colors.amber.shade900, fontSize: 13),
                      ),
                      Text(
                        '${incomingRequests.first['name']} (${incomingRequests.first['score']}% Match) wants to partner up for accommodation.',
                        style: TextStyle(color: Colors.amber.shade900, fontSize: 12),
                      ),
                    ],
                  ),
                ),
                ElevatedButton(
                  onPressed: () => setState(() => _currentNavIndex = 1),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFD97706),
                    foregroundColor: Colors.white,
                  ),
                  child: const Text('Review', style: TextStyle(fontSize: 12)),
                ),
              ],
            ),
          ),

        // Hero Card with Real Campus Background Photography
        Container(
          height: 190,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(22),
            boxShadow: [
              BoxShadow(
                color: Colors.blue.withOpacity(0.25),
                blurRadius: 16,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(22),
            child: Stack(
              children: [
                // Background Photo
                Positioned.fill(
                  child: Image.network(
                    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1000&auto=format&fit=crop&q=80',
                    fit: BoxFit.cover,
                  ),
                ),
                // Gradient Overlay
                Positioned.fill(
                  child: Container(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [
                          const Color(0xFF1E3A8A).withOpacity(0.92),
                          const Color(0xFF2563EB).withOpacity(0.78),
                        ],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                    ),
                  ),
                ),
                // Content
                Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: const Row(
                              children: [
                                Icon(Icons.auto_awesome, color: Colors.yellowAccent, size: 14),
                                SizedBox(width: 4),
                                Text('Smart Match Engine Active', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                              ],
                            ),
                          ),
                          TextButton.icon(
                            onPressed: () => _showSurveyModal(context),
                            icon: const Icon(Icons.edit_note, color: Colors.white, size: 16),
                            label: const Text('Edit Preferences', style: TextStyle(color: Colors.white, fontSize: 12)),
                          ),
                        ],
                      ),
                      const Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Find Your Ideal Roommate',
                            style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
                          ),
                          SizedBox(height: 4),
                          Text(
                            'Matched by study habits, sleep schedules, and cleanliness.',
                            style: TextStyle(color: Color(0xFFE0E7FF), fontSize: 12),
                          ),
                        ],
                      ),
                      ElevatedButton.icon(
                        onPressed: () => setState(() => _currentNavIndex = 1),
                        icon: const Icon(Icons.people_alt_rounded, size: 16),
                        label: const Text('Explore Compatible Students (4)', style: TextStyle(fontWeight: FontWeight.bold)),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.white,
                          foregroundColor: const Color(0xFF1E40AF),
                          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 16),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),

        const SizedBox(height: 24),

        // Quick Campus Services
        const Text(
          'Student Services',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            _buildInteractiveActionCard(
              title: 'Active Class',
              subtitle: 'INF2009F • Room 102',
              icon: Icons.access_time_filled_rounded,
              color: Colors.indigo,
              onTap: () => setState(() => _currentNavIndex = 2),
            ),
            const SizedBox(width: 12),
            _buildInteractiveActionCard(
              title: 'Residence Hall',
              subtitle: 'Tugwell Block B',
              icon: Icons.apartment_rounded,
              color: const Color(0xFF059669),
              onTap: () => _showResidenceInfoModal(context),
            ),
            const SizedBox(width: 12),
            _buildInteractiveActionCard(
              title: 'Campus Feed',
              subtitle: '3 New Notices',
              icon: Icons.campaign_rounded,
              color: Colors.orange.shade800,
              onTap: () => setState(() => _currentNavIndex = 3),
            ),
          ],
        ),

        const SizedBox(height: 24),

        // Top Match Spotlight
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text(
              '⭐ Highest Ranked Compatibility',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
            ),
            TextButton(
              onPressed: () => setState(() => _currentNavIndex = 1),
              child: const Text('View All'),
            ),
          ],
        ),
        const SizedBox(height: 8),
        _buildRoommateCard(_matches[0]),
      ],
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. ROOMMATES MATCHING TAB WITH REAL STUDENT PHOTOS
  // ═══════════════════════════════════════════════════════════════════════════
  Widget _buildLiveRoommatesTab() {
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Compatible Roommates',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Ranked by compatibility percentage with your questionnaire.',
                    style: TextStyle(fontSize: 12, color: Colors.grey.shade600),
                  ),
                ],
              ),
            ),
            IconButton(
              icon: const Icon(Icons.tune_rounded, color: Color(0xFF2563EB)),
              tooltip: 'Adjust Match Weights',
              onPressed: () => _showWeightAdjusterModal(context),
            ),
          ],
        ),
        const SizedBox(height: 16),
        ..._matches.map((candidate) => Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: _buildRoommateCard(candidate),
            )),
      ],
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. TIMETABLE TAB
  // ═══════════════════════════════════════════════════════════════════════════
  Widget _buildLiveTimetableTab() {
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Class Timetable',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
                ),
                Text('Monday • Semester 1 Week 4', style: TextStyle(color: Colors.grey.shade600, fontSize: 12)),
              ],
            ),
            ElevatedButton.icon(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Timetable synchronized with University SIS!'), backgroundColor: Colors.green),
                );
              },
              icon: const Icon(Icons.sync_rounded, size: 14),
              label: const Text('Sync SIS', style: TextStyle(fontSize: 12)),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF2563EB),
                foregroundColor: Colors.white,
              ),
            ),
          ],
        ),
        const SizedBox(height: 18),
        ..._classes.map((cls) => _buildTimetableItem(cls)),
      ],
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. CAMPUS TAB WITH EVENT & RESIDENCE PHOTOS
  // ═══════════════════════════════════════════════════════════════════════════
  Widget _buildLiveCampusTab() {
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        const Text(
          'Campus Life & Notices',
          style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
        ),
        Text('Official university, residence, and social updates', style: TextStyle(color: Colors.grey.shade600, fontSize: 12)),
        const SizedBox(height: 16),

        // Interactive Campus Map Card with Photo
        Container(
          height: 140,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(18),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.06),
                blurRadius: 10,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(18),
            child: Stack(
              children: [
                Positioned.fill(
                  child: Image.network(
                    'https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80',
                    fit: BoxFit.cover,
                  ),
                ),
                Positioned.fill(
                  child: Container(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [
                          const Color(0xFF047857).withOpacity(0.92),
                          const Color(0xFF10B981).withOpacity(0.70),
                        ],
                        begin: Alignment.centerLeft,
                        end: Alignment.centerRight,
                      ),
                    ),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    children: [
                      const Icon(Icons.map_rounded, color: Colors.white, size: 40),
                      const SizedBox(width: 14),
                      const Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text('Campus Navigation & Map', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 16)),
                            SizedBox(height: 2),
                            Text('Find lecture venues, residence halls, library & cafeterias.', style: TextStyle(color: Color(0xFFD1FAE5), fontSize: 12)),
                          ],
                        ),
                      ),
                      ElevatedButton(
                        onPressed: () => _showCampusMapModal(context),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.white,
                          foregroundColor: const Color(0xFF047857),
                        ),
                        child: const Text('Open Map', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),

        const SizedBox(height: 20),
        const Text('Announcements & Student Events', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
        const SizedBox(height: 10),

        ..._announcements.map((post) => _buildAnnouncementCard(post)),
      ],
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. PROFILE TAB WITH AVATAR
  // ═══════════════════════════════════════════════════════════════════════════
  Widget _buildLiveProfileTab() {
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Center(
          child: Column(
            children: [
              Stack(
                children: [
                  CircleAvatar(
                    radius: 50,
                    backgroundImage: NetworkImage(_myAvatar),
                  ),
                  Positioned(
                    bottom: 0,
                    right: 0,
                    child: Container(
                      padding: const EdgeInsets.all(6),
                      decoration: const BoxDecoration(color: Color(0xFF2563EB), shape: BoxShape.circle),
                      child: const Icon(Icons.camera_alt, color: Colors.white, size: 16),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                _studentName,
                style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
              ),
              Text('Student ID: $_studentNumber • Year $_yearOfStudy', style: const TextStyle(fontSize: 12, color: Colors.grey)),
              Text(_degree, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: Color(0xFF2563EB))),
              const SizedBox(height: 4),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                decoration: BoxDecoration(
                  color: Colors.green.shade50,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.green.shade200),
                ),
                child: Text('Residence: $_residence', style: TextStyle(color: Colors.green.shade800, fontSize: 11, fontWeight: FontWeight.bold)),
              ),
            ],
          ),
        ),

        const SizedBox(height: 24),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.grey.shade200),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Roommate Preferences', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
                  TextButton.icon(
                    onPressed: () => _showSurveyModal(context),
                    icon: const Icon(Icons.edit, size: 14),
                    label: const Text('Edit', style: TextStyle(fontSize: 12)),
                  ),
                ],
              ),
              const Divider(),
              _buildProfileRow(Icons.bedtime_outlined, 'Sleep Schedule', _mySleepSchedule),
              _buildProfileRow(Icons.menu_book_outlined, 'Study Style', _myStudyHabit),
              _buildProfileRow(Icons.cleaning_services_outlined, 'Cleanliness', '${_myCleanliness.toStringAsFixed(1)} / 5.0'),
              _buildProfileRow(Icons.groups_outlined, 'Social Style', _mySocialPreference),
              _buildProfileRow(Icons.volume_down_outlined, 'Noise Level', _myNoiseTolerance),
              const SizedBox(height: 10),
              const Text('Hobbies & Extracurriculars:', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey)),
              const SizedBox(height: 6),
              Wrap(
                spacing: 6,
                children: _myHobbies
                    .map((h) => Chip(
                          label: Text(h, style: const TextStyle(fontSize: 11)),
                          backgroundColor: const Color(0xFFEFF6FF),
                          visualDensity: VisualDensity.compact,
                        ))
                    .toList(),
              ),
            ],
          ),
        ),

        const SizedBox(height: 16),
        ElevatedButton.icon(
          onPressed: () => _showSurveyModal(context),
          icon: const Icon(Icons.tune),
          label: const Text('Update Matching Questionnaire'),
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF2563EB),
            foregroundColor: Colors.white,
            padding: const EdgeInsets.all(14),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
        ),
      ],
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // REUSABLE CARD COMPONENTS
  // ═══════════════════════════════════════════════════════════════════════════

  Widget _buildRoommateCard(Map<String, dynamic> candidate) {
    final score = candidate['score'] as int;
    final status = candidate['requestStatus'] as String;
    final isAccepted = status == 'accepted';
    final isIncoming = status == 'incoming';
    final isSent = status == 'sent';

    Color scoreColor = score >= 90
        ? const Color(0xFF059669)
        : (score >= 80 ? const Color(0xFF2563EB) : const Color(0xFFD97706));

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: isAccepted
              ? Colors.green
              : (isIncoming ? Colors.amber : Colors.grey.shade200),
          width: isAccepted || isIncoming ? 2 : 1,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header with Real Student Photo
          Row(
            children: [
              CircleAvatar(
                radius: 28,
                backgroundImage: NetworkImage(candidate['photo'] as String),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      candidate['name'] as String,
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
                    ),
                    Text(candidate['course'] as String, style: TextStyle(fontSize: 11, color: Colors.grey.shade600)),
                    Text(candidate['residence'] as String, style: const TextStyle(fontSize: 11, color: Color(0xFF2563EB), fontWeight: FontWeight.w600)),
                  ],
                ),
              ),
              // Match Badge
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: scoreColor.withOpacity(0.12),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Row(
                  children: [
                    Icon(Icons.bolt_rounded, size: 15, color: scoreColor),
                    const SizedBox(width: 2),
                    Text(
                      '$score%',
                      style: TextStyle(color: scoreColor, fontWeight: FontWeight.bold, fontSize: 13),
                    ),
                  ],
                ),
              ),
            ],
          ),

          const SizedBox(height: 14),

          // Matching Reasons
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: const Color(0xFFF8FAFC),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Icon(Icons.insights_rounded, size: 14, color: Color(0xFF2563EB)),
                    SizedBox(width: 4),
                    Text('Why you match:', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF475569))),
                  ],
                ),
                const SizedBox(height: 6),
                ...(candidate['reasons'] as List<String>).map((r) => Padding(
                      padding: const EdgeInsets.only(bottom: 3),
                      child: Row(
                        children: [
                          const Icon(Icons.check_circle_rounded, size: 13, color: Colors.green),
                          const SizedBox(width: 6),
                          Expanded(child: Text(r, style: const TextStyle(fontSize: 12, color: Color(0xFF334155)))),
                        ],
                      ),
                    )),
                if ((candidate['conflicts'] as List).isNotEmpty) ...[
                  const SizedBox(height: 4),
                  ...(candidate['conflicts'] as List<String>).map((c) => Row(
                        children: [
                          const Icon(Icons.warning_amber_rounded, size: 13, color: Colors.orange),
                          const SizedBox(width: 6),
                          Expanded(child: Text('Notice: $c', style: const TextStyle(fontSize: 12, color: Colors.orange))),
                        ],
                      )),
                ],
              ],
            ),
          ),

          const SizedBox(height: 12),

          // Tags
          Wrap(
            spacing: 6,
            children: (candidate['tags'] as List<String>)
                .map((t) => Chip(
                      label: Text(t, style: const TextStyle(fontSize: 10)),
                      backgroundColor: const Color(0xFFF1F5F9),
                      visualDensity: VisualDensity.compact,
                    ))
                .toList(),
          ),

          const SizedBox(height: 14),

          // Actions
          if (isAccepted)
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.green.shade50,
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.handshake_rounded, color: Colors.green, size: 18),
                  SizedBox(width: 8),
                  Text('Confirmed Roommate Agreement!', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold, fontSize: 13)),
                ],
              ),
            )
          else if (isIncoming)
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () {
                      setState(() => candidate['requestStatus'] = 'none');
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text('Declined request from ${candidate['name']}')),
                      );
                    },
                    child: const Text('Decline', style: TextStyle(color: Colors.grey)),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: () {
                      setState(() => candidate['requestStatus'] = 'accepted');
                      _showMatchSuccessDialog(context, candidate['name']);
                    },
                    icon: const Icon(Icons.check, size: 16),
                    label: const Text('Accept Match'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.green,
                      foregroundColor: Colors.white,
                    ),
                  ),
                ),
              ],
            )
          else
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => _showBreakdownModal(context, candidate),
                    style: OutlinedButton.styleFrom(
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    child: const Text('Score Breakdown', style: TextStyle(fontSize: 12)),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: isSent
                        ? null
                        : () {
                            setState(() => candidate['requestStatus'] = 'sent');
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text('Roommate proposal sent to ${candidate['name']}!'),
                                backgroundColor: Colors.blue,
                              ),
                            );
                          },
                    icon: Icon(isSent ? Icons.done : Icons.send_rounded, size: 14),
                    label: Text(isSent ? 'Request Sent' : 'Connect', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF2563EB),
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                  ),
                ),
              ],
            ),
        ],
      ),
    );
  }

  Widget _buildAnnouncementCard(Map<String, dynamic> post) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: Colors.grey.shade200),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.03),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Event / Announcement Photo
          ClipRRect(
            borderRadius: const BorderRadius.vertical(top: Radius.circular(18)),
            child: Image.network(
              post['image'] as String,
              height: 150,
              width: double.infinity,
              fit: BoxFit.cover,
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: const Color(0xFFDBEAFE),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(post['tag'], style: const TextStyle(color: Color(0xFF1D4ED8), fontSize: 11, fontWeight: FontWeight.bold)),
                    ),
                    Text(post['time'], style: TextStyle(fontSize: 11, color: Colors.grey.shade500)),
                  ],
                ),
                const SizedBox(height: 8),
                Text(post['title'], style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Color(0xFF0F172A))),
                const SizedBox(height: 4),
                Text(post['body'], style: TextStyle(fontSize: 12, color: Colors.grey.shade700, height: 1.4)),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    TextButton.icon(
                      onPressed: () {
                        setState(() {
                          post['liked'] = !post['liked'];
                          post['likes'] += post['liked'] ? 1 : -1;
                        });
                      },
                      icon: Icon(post['liked'] ? Icons.favorite : Icons.favorite_border, color: Colors.red, size: 16),
                      label: Text('${post['likes']} likes', style: const TextStyle(fontSize: 11, color: Colors.grey)),
                    ),
                    TextButton.icon(
                      onPressed: () {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Notice saved to your bookmarks!')),
                        );
                      },
                      icon: const Icon(Icons.bookmark_border, size: 16),
                      label: const Text('Save', style: TextStyle(fontSize: 11)),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTimetableItem(Map<String, dynamic> cls) {
    final isNow = cls['isNow'] as bool;
    final isAttended = cls['attended'] as bool;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: isNow ? const Color(0xFF2563EB) : Colors.grey.shade200, width: isNow ? 2 : 1),
        boxShadow: [
          BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 8, offset: const Offset(0, 3)),
        ],
      ),
      child: Row(
        children: [
          Checkbox(
            value: isAttended,
            onChanged: (val) {
              setState(() => cls['attended'] = val);
            },
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(cls['code'], style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFF2563EB))),
                    if (isNow)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: Colors.green.shade50, borderRadius: BorderRadius.circular(8)),
                        child: Text('Active Class', style: TextStyle(color: Colors.green.shade800, fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                  ],
                ),
                Text(cls['name'], style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                const SizedBox(height: 4),
                Row(
                  children: [
                    Icon(Icons.schedule, size: 13, color: Colors.grey.shade500),
                    const SizedBox(width: 4),
                    Text(cls['time'], style: TextStyle(fontSize: 11, color: Colors.grey.shade600)),
                    const SizedBox(width: 12),
                    Icon(Icons.room, size: 13, color: Colors.grey.shade500),
                    const SizedBox(width: 4),
                    Text(cls['venue'], style: TextStyle(fontSize: 11, color: Colors.grey.shade600)),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInteractiveActionCard({
    required String title,
    required String subtitle,
    required IconData icon,
    required Color color,
    required VoidCallback onTap,
  }) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.grey.shade200),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              CircleAvatar(
                radius: 16,
                backgroundColor: color.withOpacity(0.12),
                child: Icon(icon, color: color, size: 18),
              ),
              const SizedBox(height: 10),
              Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: Color(0xFF0F172A))),
              Text(subtitle, style: TextStyle(fontSize: 10, color: Colors.grey.shade600), maxLines: 1, overflow: TextOverflow.ellipsis),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildProfileRow(IconData icon, String label, String val) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Icon(icon, size: 18, color: const Color(0xFF2563EB)),
          const SizedBox(width: 10),
          Text('$label: ', style: const TextStyle(fontSize: 12, color: Colors.grey)),
          Expanded(child: Text(val, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)))),
        ],
      ),
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // MODALS
  // ═══════════════════════════════════════════════════════════════════════════

  void _showBreakdownModal(BuildContext context, Map<String, dynamic> candidate) {
    final breakdown = candidate['breakdown'] as Map<String, dynamic>;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Score Breakdown (${candidate['name']})', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                Text('${candidate['score']}% Total', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF2563EB))),
              ],
            ),
            const SizedBox(height: 16),
            ...breakdown.entries.map((e) => Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(e.key, style: const TextStyle(fontSize: 13)),
                          Text('${e.value}%', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        ],
                      ),
                      const SizedBox(height: 4),
                      LinearProgressIndicator(
                        value: (e.value as int) / 100,
                        backgroundColor: Colors.grey.shade200,
                        color: const Color(0xFF2563EB),
                        minHeight: 6,
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ],
                  ),
                )),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Close'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showSurveyModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.only(left: 24, right: 24, top: 24, bottom: MediaQuery.of(ctx).viewInsets.bottom + 24),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Icon(Icons.tune_rounded, color: Color(0xFF2563EB)),
                    SizedBox(width: 8),
                    Text('Lifestyle & Study Questionnaire', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                  ],
                ),
                const SizedBox(height: 16),
                const Text('Cleanliness Standard (1: Relaxed → 5: Spotless)', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                Slider(
                  value: _myCleanliness,
                  min: 1,
                  max: 5,
                  divisions: 4,
                  label: '${_myCleanliness.toStringAsFixed(1)} / 5',
                  onChanged: (val) {
                    setModalState(() => _myCleanliness = val);
                    setState(() => _myCleanliness = val);
                  },
                ),
                const SizedBox(height: 10),
                const Text('Sleep & Wake Schedule', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                DropdownButton<String>(
                  value: _mySleepSchedule,
                  isExpanded: true,
                  items: const [
                    DropdownMenuItem(value: 'Before 22:00 (Early Bird)', child: Text('Before 22:00 (Early Bird)')),
                    DropdownMenuItem(value: '23:00 - 07:00 (Moderate)', child: Text('23:00 - 07:00 (Moderate)')),
                    DropdownMenuItem(value: 'Past 01:00 AM (Night Owl)', child: Text('Past 01:00 AM (Night Owl)')),
                  ],
                  onChanged: (val) {
                    setModalState(() => _mySleepSchedule = val!);
                    setState(() => _mySleepSchedule = val!);
                  },
                ),
                const SizedBox(height: 16),
                const Text('Study Style', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                DropdownButton<String>(
                  value: _myStudyHabit,
                  isExpanded: true,
                  items: const [
                    DropdownMenuItem(value: 'Strict Absolute Silence', child: Text('Strict Absolute Silence')),
                    DropdownMenuItem(value: 'Quiet / Night Owl', child: Text('Quiet / Night Owl')),
                    DropdownMenuItem(value: 'Background Music / Podcasts', child: Text('Background Music / Podcasts')),
                    DropdownMenuItem(value: 'Group Study & Discussions', child: Text('Group Study & Discussions')),
                  ],
                  onChanged: (val) {
                    setModalState(() => _myStudyHabit = val!);
                    setState(() => _myStudyHabit = val!);
                  },
                ),
                const SizedBox(height: 20),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () {
                      Navigator.pop(ctx);
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Preferences recalculated and saved!'), backgroundColor: Colors.green),
                      );
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF2563EB),
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.all(14),
                    ),
                    child: const Text('Save & Recalculate Matches'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  void _showWeightAdjusterModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Configurable Match Weights', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            const Text('Weights as configured in matching engine specification:', style: TextStyle(fontSize: 12, color: Colors.grey)),
            const SizedBox(height: 12),
            _buildWeightRow('Study Habits', '20%'),
            _buildWeightRow('Personality Compatibility', '20%'),
            _buildWeightRow('Sleeping Schedule', '15%'),
            _buildWeightRow('Cleanliness', '15%'),
            _buildWeightRow('Hobbies & Interests', '10%'),
            _buildWeightRow('Social Preferences', '10%'),
            _buildWeightRow('Roommate Expectations', '10%'),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Done'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildWeightRow(String label, String pct) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 13)),
          Text(pct, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF2563EB))),
        ],
      ),
    );
  }

  void _showMatchSuccessDialog(BuildContext context, String matchName) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.check_circle, color: Colors.green),
            SizedBox(width: 8),
            Text('Roommate Confirmed!'),
          ],
        ),
        content: Text('You and $matchName are now officially matched for Semester 1 accommodation. A digital roommate agreement has been generated.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Awesome!'),
          ),
        ],
      ),
    );
  }

  void _showResidenceInfoModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => Container(
        height: 480,
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: Image.network(
                'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop&q=80',
                height: 160,
                width: double.infinity,
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(height: 14),
            const Text('Tugwell Hall Residence (North Campus)', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
            const SizedBox(height: 6),
            const Text('• Assigned Room: B204 (Double Occupancy)', style: TextStyle(fontSize: 13)),
            const Text('• Capacity: 2 Students (1 Vacancy remaining)', style: TextStyle(fontSize: 13)),
            const Text('• Residence Warden: Dr. K. Mthembu (Office B02)', style: TextStyle(fontSize: 13)),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Close'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showCampusMapModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => Container(
        padding: const EdgeInsets.all(24),
        height: 420,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Campus Navigation & Key Venues', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            Expanded(
              child: ListView(
                children: const [
                  ListTile(leading: Icon(Icons.school, color: Colors.blue), title: Text('Leslie Social Building'), subtitle: Text('Computer Science Lecture Theatres')),
                  ListTile(leading: Icon(Icons.local_library, color: Colors.amber), title: Text('Chancellor Oppenheimer Library'), subtitle: Text('Quiet Study 24/7')),
                  ListTile(leading: Icon(Icons.apartment, color: Colors.indigo), title: Text('Tugwell & Marquard Residences'), subtitle: Text('North Campus Accommodation')),
                  ListTile(leading: Icon(Icons.restaurant, color: Colors.orange), title: Text('Central Dining Hall'), subtitle: Text('Breakfast, Lunch & Dinner: 07:00 - 20:00')),
                  ListTile(leading: Icon(Icons.local_hospital, color: Colors.red), title: Text('Student Health & Wellness Clinic'), subtitle: Text('Sports Centre Level 1')),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

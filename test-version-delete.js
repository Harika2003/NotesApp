// Test version deletion functionality
const testVersionDelete = async () => {
  try {
    console.log('🧪 Testing version deletion...');
    
    // Step 1: Create a test note
    console.log('1️⃣ Creating test note...');
    const createResponse = await fetch('http://localhost:5000/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Version Test Note',
        content: 'Original content for version testing'
      })
    });

    if (!createResponse.ok) {
      throw new Error('Failed to create test note');
    }

    const testNote = await createResponse.json();
    console.log('✅ Test note created:', testNote._id);

    // Step 2: Update the note to create a version
    console.log('2️⃣ Creating version...');
    const updateResponse = await fetch(`http://localhost:5000/api/notes/${testNote._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Updated Version Test Note',
        content: 'Updated content for version testing',
        hasChanges: true
      })
    });

    if (!updateResponse.ok) {
      throw new Error('Failed to update note');
    }

    const updatedNote = await updateResponse.json();
    console.log('✅ Note updated with version:', updatedNote.versions.length, 'versions');

    // Step 3: Test version deletion
    if (updatedNote.versions.length > 0) {
      console.log('3️⃣ Testing version deletion...');
      const deleteResponse = await fetch(`http://localhost:5000/api/notes/${testNote._id}/versions/0`, {
        method: 'DELETE'
      });

      if (!deleteResponse.ok) {
        const errorData = await deleteResponse.json();
        throw new Error('Version deletion failed: ' + (errorData.error || 'Unknown error'));
      }

      const deleteResult = await deleteResponse.json();
      console.log('✅ Version deleted successfully:', deleteResult);
    } else {
      console.log('ℹ️ No versions to delete');
    }

    console.log('🎉 Version deletion test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

// Run the test
testVersionDelete();
